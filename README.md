# MVTRadiantNexus

MVT Radiant Nexus is a Vite + React frontend paired with a FastAPI intake service for manual document uploads and routing workflows.

## Repository structure

- `radiant-home/` - frontend application
- `api/` - FastAPI intake service
- `warehouse/` - SQL warehouse blueprint assets

## Frontend setup

```bash
cd radiant-home
npm install
npm run dev
```

The frontend runs on `http://127.0.0.1:5174` and proxies `/api` calls to the backend.

## Backend setup

```bash
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python -m uvicorn api.intake_service:app --app-dir . --host 127.0.0.1 --port 8008
```

The backend runs on `http://127.0.0.1:8008`.

## Notes

- Runtime uploads and generated queue data are intentionally excluded from version control.
- Frontend build output and installed dependencies are also excluded from version control.
