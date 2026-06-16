import { useEffect, useRef, useState } from 'react'
import {
  Bot,
  FileSpreadsheet,
  FileText,
  LoaderCircle,
  ShieldCheck,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { UPLOAD_CHANNELS } from '../data/nexusBlueprint'
import './IntakeStudio.css'

const COMMON_SCHEMA = [
  'batch_id',
  'document_id',
  'source_system',
  'source_file_name',
  'source_row_number',
  'extracted_payload',
  'ai_detected_entity',
  'ai_detected_tags',
  'ai_confidence',
  'lineage_reference',
]

export default function IntakeStudio() {
  const { addChatMessage, setCopilotOpen } = useApp()
  const [queue, setQueue] = useState([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState('')
  const [selectedItemId, setSelectedItemId] = useState(null)
  const inputRef = useRef(null)

  const selectedItem = queue.find((item) => item.id === selectedItemId) || queue[0] || null

  const loadQueue = async () => {
    setLoading(true)
    setError('')
    try {
      const response = await fetch('/api/intake/queue')
      if (!response.ok) throw new Error('Unable to load intake queue.')
      const data = await response.json()
      setQueue(data)
      setSelectedItemId((current) => current ?? data[0]?.id ?? null)
    } catch (err) {
      setError(err.message || 'Unable to reach the intake service.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadQueue()
  }, [])

  const uploadFiles = async (fileList) => {
    const files = Array.from(fileList || []).filter(Boolean)
    if (!files.length) return

    setUploading(true)
    setError('')
    try {
      const formData = new FormData()
      files.forEach((file) => formData.append('files', file))

      const response = await fetch('/api/intake/upload', {
        method: 'POST',
        body: formData,
      })

      const payload = await response.json()
      if (!response.ok) throw new Error(payload.detail || 'Upload failed.')

      setQueue((current) => {
        const next = [...payload.items, ...current]
        setSelectedItemId(payload.items[0]?.id ?? current[0]?.id ?? null)
        return next
      })
    } catch (err) {
      setError(err.message || 'Upload failed.')
    } finally {
      setUploading(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  const removeItem = async (itemId) => {
    try {
      const response = await fetch(`/api/intake/queue/${itemId}`, { method: 'DELETE' })
      if (!response.ok) throw new Error('Unable to delete upload.')
      setQueue((current) => {
        const next = current.filter((item) => item.id !== itemId)
        if (selectedItemId === itemId) {
          setSelectedItemId(next[0]?.id ?? null)
        }
        return next
      })
    } catch (err) {
      setError(err.message || 'Unable to delete upload.')
    }
  }

  const clearQueue = async () => {
    try {
      const response = await fetch('/api/intake/queue', { method: 'DELETE' })
      if (!response.ok) throw new Error('Unable to clear queue.')
      setQueue([])
      setSelectedItemId(null)
    } catch (err) {
      setError(err.message || 'Unable to clear queue.')
    }
  }

  return (
    <div className="intake-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">AI Intake Studio</h1>
          <p className="page-sub">
            Receive Excel sheets and PDF files into a common Bronze intake schema, then let AI propose routing and tagging.
          </p>
        </div>
      </div>

      <section className="intake-hero">
        <div
          className={`dropzone-card ${dragging ? 'dropzone-card--dragging' : ''}`}
          onDragOver={(event) => {
            event.preventDefault()
            setDragging(true)
          }}
          onDragLeave={(event) => {
            event.preventDefault()
            setDragging(false)
          }}
          onDrop={(event) => {
            event.preventDefault()
            setDragging(false)
            uploadFiles(event.dataTransfer.files)
          }}
        >
          <div className="dropzone-icon">
            <UploadCloud size={22} />
          </div>
          <div>
            <h2>Common inbound dock for analyst files</h2>
            <p>
              Uploads do not jump straight into business marts. They land first in Bronze with file-level lineage,
              AI classification, and approval checkpoints.
            </p>
            <div className="dropzone-actions">
              <input
                ref={inputRef}
                type="file"
                accept=".xlsx,.xlsm,.xltx,.xltm,.csv,.pdf"
                multiple
                className="file-input-hidden"
                onChange={(event) => uploadFiles(event.target.files)}
              />
              <button className="btn-primary" onClick={() => inputRef.current?.click()} disabled={uploading}>
                {uploading ? <LoaderCircle size={13} className="spin" /> : <UploadCloud size={13} />}
                {uploading ? 'Uploading...' : 'Choose Files'}
              </button>
              <span className="dropzone-help">or drag Excel / PDF files here</span>
            </div>
          </div>
        </div>
        <div className="intake-actions">
          <button
            className="btn-primary"
            onClick={() => {
              addChatMessage('user', 'Propose tags and destination entities for uploaded Excel and PDF files.')
              setCopilotOpen(true)
            }}
          >
            <Bot size={13} /> Simulate AI Routing
          </button>
          <button className="btn-secondary" onClick={loadQueue} disabled={loading || uploading}>
            {loading ? <LoaderCircle size={13} className="spin" /> : <ShieldCheck size={13} />}
            Refresh Queue
          </button>
        </div>
      </section>

      {error ? <div className="intake-error">{error}</div> : null}

      <div className="channel-grid">
        {UPLOAD_CHANNELS.map((channel) => (
          <article key={channel.type} className="channel-card">
            <div className="channel-top">
              <div className="channel-icon">
                {channel.type === 'Excel' ? <FileSpreadsheet size={16} /> : <FileText size={16} />}
              </div>
              <div>
                <h3>{channel.type}</h3>
                <p>{channel.accepted}</p>
              </div>
            </div>
            <p className="channel-flow">{channel.flow}</p>
          </article>
        ))}
      </div>

      <div className="content-grid">
        <section className="panel panel--wide">
          <div className="panel-header">
            <div>
              <span className="panel-kicker">AI review queue</span>
              <h2 className="panel-title">Proposed routing before publish</h2>
            </div>
            <button className="btn-ghost" onClick={clearQueue} disabled={!queue.length || uploading}>
              <Trash2 size={13} /> Clear Queue
            </button>
          </div>
          <div className="queue-grid">
            {!loading && !queue.length ? (
              <article className="queue-card queue-card--empty">
                <h3>No uploaded files yet</h3>
                <p>Upload an Excel workbook, CSV, or PDF to create a real intake record.</p>
              </article>
            ) : null}

            {queue.map((item) => (
              <article
                key={item.id}
                className={`queue-card ${selectedItemId === item.id ? 'queue-card--selected' : ''}`}
                onClick={() => setSelectedItemId(item.id)}
              >
                <div className="queue-top">
                  <div>
                    <h3>{item.fileName}</h3>
                    <p>{item.detectedAs}</p>
                  </div>
                  <div className="queue-top-actions">
                    <span className="confidence-pill">{item.confidence}</span>
                    <button
                      className="icon-btn"
                      onClick={(event) => {
                        event.stopPropagation()
                        removeItem(item.id)
                      }}
                      title="Remove file"
                    >
                      <X size={12} />
                    </button>
                  </div>
                </div>
                <div className="queue-meta">
                  <span>{item.type}</span>
                  <strong>{item.proposedTarget}</strong>
                </div>
                <div className="entity-group">
                  {item.tags.map((tag) => (
                    <span key={tag} className="entity-pill entity-pill--muted">{tag}</span>
                  ))}
                </div>
                <div className="queue-status">
                  <ShieldCheck size={13} />
                  <span>{item.status}</span>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="panel">
          <div className="panel-header">
            <div>
              <span className="panel-kicker">Intake detail</span>
              <h2 className="panel-title">Extracted payload and common schema</h2>
            </div>
          </div>
          {selectedItem ? (
            <div className="detail-stack">
              <div className="detail-card">
                <div className="detail-row"><span>Batch</span><code>{selectedItem.batchId}</code></div>
                <div className="detail-row"><span>Document</span><code>{selectedItem.documentId}</code></div>
                <div className="detail-row"><span>Stored file</span><code>{selectedItem.lineageReference}</code></div>
                <div className="detail-row"><span>Rows</span><strong>{selectedItem.rowCount ?? 'n/a'}</strong></div>
                <div className="detail-row"><span>Sheets / Pages</span><strong>{selectedItem.sheetCount ?? selectedItem.pageCount ?? 'n/a'}</strong></div>
              </div>

              {selectedItem.headers?.length ? (
                <div className="detail-card">
                  <h3>Detected headers</h3>
                  <div className="entity-group">
                    {selectedItem.headers.map((header) => (
                      <span key={header} className="entity-pill entity-pill--muted">{header}</span>
                    ))}
                  </div>
                </div>
              ) : null}

              {selectedItem.previewRecords?.length ? (
                <div className="detail-card">
                  <h3>Preview rows</h3>
                  <div className="preview-table-wrap">
                    <table className="preview-table">
                      <thead>
                        <tr>
                          {Object.keys(selectedItem.previewRecords[0]).map((column) => (
                            <th key={column}>{column}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {selectedItem.previewRecords.map((record, index) => (
                          <tr key={`${selectedItem.id}-${index}`}>
                            {Object.entries(record).map(([column, value]) => (
                              <td key={column}>{value}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : null}

              {selectedItem.summary ? (
                <div className="detail-card">
                  <h3>Extracted text preview</h3>
                  <p className="summary-copy">{selectedItem.summary}</p>
                </div>
              ) : null}
            </div>
          ) : null}

          <div className="schema-stack">
            {COMMON_SCHEMA.map((field) => (
              <div key={field} className="schema-row">
                <code>{field}</code>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
