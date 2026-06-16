from __future__ import annotations

import csv
import io
import json
import re
import shutil
from datetime import datetime, timezone
from pathlib import Path
from typing import Any
from uuid import uuid4

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from openpyxl import load_workbook
from pypdf import PdfReader

APP_ROOT = Path(__file__).resolve().parent.parent
RUNTIME_DIR = APP_ROOT / "runtime"
UPLOADS_DIR = RUNTIME_DIR / "uploads"
QUEUE_PATH = RUNTIME_DIR / "intake_queue.json"

ALLOWED_EXTENSIONS = {
    ".xlsx": "Excel",
    ".xlsm": "Excel",
    ".xltx": "Excel",
    ".xltm": "Excel",
    ".csv": "Excel",
    ".pdf": "PDF",
}


def ensure_runtime() -> None:
    RUNTIME_DIR.mkdir(exist_ok=True)
    UPLOADS_DIR.mkdir(exist_ok=True)
    if not QUEUE_PATH.exists():
        QUEUE_PATH.write_text("[]", encoding="utf-8")


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def load_queue() -> list[dict[str, Any]]:
    ensure_runtime()
    return json.loads(QUEUE_PATH.read_text(encoding="utf-8"))


def save_queue(queue: list[dict[str, Any]]) -> None:
    ensure_runtime()
    QUEUE_PATH.write_text(json.dumps(queue, indent=2), encoding="utf-8")


def tokenize(*parts: str) -> str:
    return " ".join(part for part in parts if part).lower()


def infer_routing(file_name: str, extracted_text: str, headers: list[str], file_type: str) -> dict[str, Any]:
    blob = tokenize(file_name, extracted_text, " ".join(headers))

    patterns = [
        {
            "keys": ("trade", "deal", "buy", "sell", "pnl", "trader"),
            "detected_as": "Trade sheet",
            "target": "silver.trade",
            "tags": ["trade", "rightangle", "deal-lifecycle"],
            "confidence": 0.93,
        },
        {
            "keys": ("schedule", "nomination", "origin", "destination", "pipeline", "tanker"),
            "detected_as": "Schedule / movement document",
            "target": "silver.schedule",
            "tags": ["schedule", "movement", "pipeline"],
            "confidence": 0.9,
        },
        {
            "keys": ("invoice", "amount", "due date", "payment", "subtotal", "tax"),
            "detected_as": "Invoice / settlement file",
            "target": "silver.invoice",
            "tags": ["invoice", "settlement", "counterparty"],
            "confidence": 0.91,
        },
        {
            "keys": ("position", "netqty", "mtm", "unrealized", "longqty", "shortqty"),
            "detected_as": "Position snapshot",
            "target": "silver.position_snapshot",
            "tags": ["positions", "mtm", "exposure"],
            "confidence": 0.88,
        },
        {
            "keys": ("risk", "var", "utilization", "limit", "tradecount"),
            "detected_as": "Risk metrics file",
            "target": "silver.risk_snapshot",
            "tags": ["risk", "var", "utilization"],
            "confidence": 0.87,
        },
        {
            "keys": ("credit", "counterparty", "exposure", "limit"),
            "detected_as": "Credit reference data",
            "target": "gold.credit_exposure_mart",
            "tags": ["credit", "counterparty", "reference"],
            "confidence": 0.8,
        },
    ]

    for pattern in patterns:
      if any(key in blob for key in pattern["keys"]):
          return {
              "detectedAs": pattern["detected_as"],
              "proposedTarget": pattern["target"],
              "tags": pattern["tags"],
              "confidence": pattern["confidence"],
              "status": "Ready for review" if pattern["confidence"] >= 0.85 else "Needs approval",
          }

    default_target = "bronze.manual_intake_raw" if file_type == "PDF" else "silver.trade"
    default_confidence = 0.68 if file_type == "PDF" else 0.74
    return {
        "detectedAs": f"Unmapped {file_type.lower()} intake",
        "proposedTarget": default_target,
        "tags": [file_type.lower(), "manual-intake"],
        "confidence": default_confidence,
        "status": "Low confidence",
    }


def normalize_headers(raw_headers: list[Any]) -> list[str]:
    headers = []
    for value in raw_headers:
        text = "" if value is None else str(value).strip()
        headers.append(text)
    return [header for header in headers if header]


def preview_rows(rows: list[list[Any]], limit: int = 5) -> list[dict[str, Any]]:
    if not rows:
        return []

    headers = normalize_headers(rows[0])
    data_rows = rows[1 : limit + 1]

    preview = []
    for row in data_rows:
        record = {}
        for index, value in enumerate(row[: len(headers)]):
            key = headers[index] if index < len(headers) else f"column_{index + 1}"
            record[key] = "" if value is None else str(value)
        if record:
            preview.append(record)
    return preview


def parse_excel(file_path: Path) -> dict[str, Any]:
    workbook = load_workbook(file_path, data_only=True)
    sheet_summaries = []
    combined_rows = 0
    first_preview = []
    text_fragments = []
    headers: list[str] = []

    for sheet_name in workbook.sheetnames[:5]:
        worksheet = workbook[sheet_name]
        rows = list(worksheet.iter_rows(values_only=True))
        non_empty_rows = [row for row in rows if any(cell not in (None, "") for cell in row)]
        row_count = max(len(non_empty_rows) - 1, 0) if non_empty_rows else 0
        combined_rows += row_count
        if non_empty_rows:
            sheet_headers = normalize_headers(list(non_empty_rows[0]))
            headers.extend(sheet_headers)
            if not first_preview:
                first_preview = preview_rows(non_empty_rows)
            for row in non_empty_rows[1:6]:
                joined = " ".join("" if value is None else str(value) for value in row)
                text_fragments.append(joined)

        sheet_summaries.append(
            {
                "sheetName": sheet_name,
                "rowCount": row_count,
                "headers": normalize_headers(list(non_empty_rows[0])) if non_empty_rows else [],
            }
        )

    text_preview = " ".join(text_fragments)[:6000]
    return {
        "kind": "Excel",
        "sheetCount": len(workbook.sheetnames),
        "sheetSummaries": sheet_summaries,
        "rowCount": combined_rows,
        "headers": sorted(set(headers)),
        "previewRecords": first_preview,
        "textPreview": text_preview,
    }


def parse_csv_file(file_path: Path) -> dict[str, Any]:
    with file_path.open("r", encoding="utf-8-sig", newline="") as handle:
        reader = list(csv.reader(handle))

    non_empty_rows = [row for row in reader if any(cell.strip() for cell in row if isinstance(cell, str))]
    headers = normalize_headers(non_empty_rows[0]) if non_empty_rows else []
    text_preview = " ".join(" ".join(row) for row in non_empty_rows[1:6])[:6000]
    return {
        "kind": "Excel",
        "sheetCount": 1,
        "sheetSummaries": [
            {
                "sheetName": "CSV",
                "rowCount": max(len(non_empty_rows) - 1, 0),
                "headers": headers,
            }
        ],
        "rowCount": max(len(non_empty_rows) - 1, 0),
        "headers": headers,
        "previewRecords": preview_rows(non_empty_rows),
        "textPreview": text_preview,
    }


def parse_pdf(file_path: Path) -> dict[str, Any]:
    reader = PdfReader(str(file_path))
    pages = []
    full_text_fragments = []

    for index, page in enumerate(reader.pages[:5]):
        text = page.extract_text() or ""
        clean_text = re.sub(r"\s+", " ", text).strip()
        pages.append(
            {
                "pageNumber": index + 1,
                "preview": clean_text[:500],
            }
        )
        full_text_fragments.append(clean_text)

    return {
        "kind": "PDF",
        "pageCount": len(reader.pages),
        "pageSummaries": pages,
        "headers": [],
        "previewRecords": [],
        "textPreview": " ".join(full_text_fragments)[:6000],
    }


def parse_uploaded_file(file_path: Path, file_type: str) -> dict[str, Any]:
    if file_path.suffix.lower() == ".csv":
        return parse_csv_file(file_path)
    if file_type == "Excel":
        return parse_excel(file_path)
    if file_type == "PDF":
        return parse_pdf(file_path)
    raise HTTPException(status_code=400, detail="Unsupported file type")


def format_confidence(value: float) -> str:
    return f"{round(value * 100)}%"


def build_queue_item(upload: UploadFile, stored_name: str, parsed: dict[str, Any]) -> dict[str, Any]:
    batch_id = str(uuid4())
    document_id = str(uuid4())
    route = infer_routing(upload.filename or stored_name, parsed.get("textPreview", ""), parsed.get("headers", []), parsed["kind"])

    return {
        "id": str(uuid4()),
        "batchId": batch_id,
        "documentId": document_id,
        "fileName": upload.filename or stored_name,
        "storedFileName": stored_name,
        "type": parsed["kind"],
        "uploadedAt": now_iso(),
        "sourceSystem": "Manual Upload",
        "detectedAs": route["detectedAs"],
        "confidence": format_confidence(route["confidence"]),
        "confidenceScore": route["confidence"],
        "proposedTarget": route["proposedTarget"],
        "tags": route["tags"],
        "status": route["status"],
        "lineageReference": f"runtime/uploads/{stored_name}",
        "summary": parsed.get("textPreview", "")[:360],
        "headers": parsed.get("headers", []),
        "sheetCount": parsed.get("sheetCount"),
        "pageCount": parsed.get("pageCount"),
        "rowCount": parsed.get("rowCount"),
        "sheetSummaries": parsed.get("sheetSummaries", []),
        "pageSummaries": parsed.get("pageSummaries", []),
        "previewRecords": parsed.get("previewRecords", []),
    }


app = FastAPI(title="MVT Intake Service")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def startup() -> None:
    ensure_runtime()


@app.get("/api/intake/health")
def intake_health() -> dict[str, Any]:
    queue = load_queue()
    return {
        "status": "ok",
        "queueCount": len(queue),
        "uploadsPath": str(UPLOADS_DIR),
    }


@app.get("/api/intake/queue")
def get_queue() -> list[dict[str, Any]]:
    queue = load_queue()
    return sorted(queue, key=lambda item: item["uploadedAt"], reverse=True)


@app.post("/api/intake/upload")
async def upload_files(files: list[UploadFile] = File(...)) -> dict[str, Any]:
    ensure_runtime()
    queue = load_queue()
    created_items = []

    for upload in files:
        suffix = Path(upload.filename or "").suffix.lower()
        if suffix not in ALLOWED_EXTENSIONS:
            raise HTTPException(status_code=400, detail=f"Unsupported file type: {suffix or 'unknown'}")

        file_type = ALLOWED_EXTENSIONS[suffix]
        stored_name = f"{uuid4()}{suffix}"
        destination = UPLOADS_DIR / stored_name

        with destination.open("wb") as handle:
            shutil.copyfileobj(upload.file, handle)

        try:
            parsed = parse_uploaded_file(destination, file_type)
            item = build_queue_item(upload, stored_name, parsed)
        except Exception as exc:  # noqa: BLE001
            destination.unlink(missing_ok=True)
            raise HTTPException(status_code=400, detail=f"Failed to parse {upload.filename}: {exc}") from exc
        finally:
            upload.file.close()

        queue.insert(0, item)
        created_items.append(item)

    save_queue(queue)
    return {"items": created_items}


@app.delete("/api/intake/queue/{item_id}")
def delete_queue_item(item_id: str) -> dict[str, Any]:
    queue = load_queue()
    match = next((item for item in queue if item["id"] == item_id), None)
    if not match:
        raise HTTPException(status_code=404, detail="Queue item not found")

    file_name = match.get("storedFileName")
    if file_name:
        (UPLOADS_DIR / file_name).unlink(missing_ok=True)

    new_queue = [item for item in queue if item["id"] != item_id]
    save_queue(new_queue)
    return {"deleted": item_id}


@app.delete("/api/intake/queue")
def clear_queue() -> dict[str, Any]:
    queue = load_queue()
    for item in queue:
        file_name = item.get("storedFileName")
        if file_name:
            (UPLOADS_DIR / file_name).unlink(missing_ok=True)

    save_queue([])
    return {"cleared": True}
