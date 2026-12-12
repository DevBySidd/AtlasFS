
import React, { useRef, useState } from 'react'
import {
  File,
  FileText,
  FileImage,
  FileArchive,
  FileCode,
  FileSpreadsheet,
  Download,
  Trash2,
  Upload,
} from 'lucide-react'
import './RecentFiles.css'

const TYPE_ICONS = {
  pdf: { icon: FileText, color: '#f87171' },
  image: { icon: FileImage, color: '#22d3ee' },
  archive: { icon: FileArchive, color: '#fbbf24' },
  code: { icon: FileCode, color: '#34d399' },
  sheet: { icon: FileSpreadsheet, color: '#4ade80' },
  text: { icon: FileText, color: '#4f8cff' },
}

const TOTAL_REPLICAS = 3

function formatDate(value) {
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return value
  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

function replicationBadge(replicas) {
  if (replicas >= TOTAL_REPLICAS) {
    return { cls: 'badge-green', label: `${replicas}/${TOTAL_REPLICAS} Replicated` }
  }
  if (replicas === 2) {
    return { cls: 'badge-amber', label: `${replicas}/${TOTAL_REPLICAS} Partial` }
  }
  return { cls: 'badge-red', label: `${replicas}/${TOTAL_REPLICAS} At risk` }
}

export default function RecentFiles({
  files,
  limit,
  title,
  subtitle,
  showActions = false,
  onDelete,
  onDownload,
  onUpload,
}) {
  const rows = typeof limit === 'number' ? files.slice(0, limit) : files

  const fileInputRef = useRef(null)
  const [uploading, setUploading] = useState(false)
  const [uploadMessage, setUploadMessage] = useState('')
  const [uploadError, setUploadError] = useState(false)

  const handleUpload = async (event) => {
    const selectedFile = event.target.files?.[0]

    if (!selectedFile) return

    setUploading(true)
    setUploadMessage('')
    setUploadError(false)

    try {
      if (!onUpload) {
        throw new Error('Upload function is not connected')
      }

      await onUpload(selectedFile)

      setUploadMessage(`${selectedFile.name} uploaded successfully`)
    } catch (error) {
      setUploadMessage(error.message || 'Upload failed')
      setUploadError(true)
    } finally {
      setUploading(false)
      event.target.value = ''
    }
  }

  return (
    <section className="rf glass">
      <div className="panel-head">
        <div>
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>

        {showActions && (
          <>
            <input
              ref={fileInputRef}
              type="file"
              hidden
              onChange={handleUpload}
            />

            <button
              className="rf-act"
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              title="Upload File"
              aria-label="Upload File"
            >
              {uploading ? 'Uploading...' : <Upload size={17} />}
            </button>
          </>
        )}
      </div>

      {uploadMessage && (
        <div
          style={{
            padding: '10px 12px',
            marginBottom: 12,
            color: uploadError ? '#f87171' : '#4ade80',
            fontSize: 13,
          }}
        >
          {uploadMessage}
        </div>
      )}

      {rows.length === 0 ? (
        <div className="rf-empty">No files stored yet.</div>
      ) : (
        <div className="rf-scroll">
          <table className="rf-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Size</th>
                <th>Uploaded</th>
                <th>Replication</th>
                {showActions && <th className="rf-right">Actions</th>}
              </tr>
            </thead>

            <tbody>
              {rows.map((f) => {
                const meta = TYPE_ICONS[f.type] || {
                  icon: File,
                  color: '#8b94b8',
                }

                const Icon = meta.icon
                const badge = replicationBadge(f.replicas)

                return (
                  <tr key={f.id}>
                    <td>
                      <div className="rf-name">
                        <span
                          className="rf-icon"
                          style={{ color: meta.color }}
                        >
                          <Icon size={17} />
                        </span>

                        <span className="rf-text">{f.name}</span>
                      </div>
                    </td>

                    <td className="rf-muted">{f.size}</td>
                    <td className="rf-muted">{formatDate(f.date)}</td>

                    <td>
                      <span className={`badge ${badge.cls}`}>
                        {badge.label}
                      </span>
                    </td>

                    {showActions && (
                      <td className="rf-right">
                        <div className="rf-actions">
                          <button
                            className="rf-act"
                            onClick={() => onDownload && onDownload(f)}
                            aria-label={`Download ${f.name}`}
                          >
                            <Download size={15} />
                          </button>

                          <button
                            className="rf-act rf-danger"
                            onClick={() => onDelete && onDelete(f.id)}
                            aria-label={`Delete ${f.name}`}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
