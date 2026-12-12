import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Upload, FileText, Sparkles, Search, Send, Bot, User, Lightbulb, Loader, Check } from 'lucide-react'
import './AIIntelligence.css'

// Future API integration (FastAPI):
//   POST `${API_URL}/ai/summarize`, `${API_URL}/ai/search`, `${API_URL}/ai/chat`
// All data below is demo data so the UI works without the backend.

const SEED_DOCS = [
  {
    id: 1,
    name: 'AtlasFS_Report.pdf',
    size: '2.4 MB',
    status: 'ready',
    pages: 12,
    summary:
      'AtlasFS is a fault-tolerant distributed file store. Files are split into chunks, replicated across three storage nodes, and tracked by a FastAPI coordinator. An AI layer adds summarization and semantic search on top of the stored documents.',
    insights: [
      'A replication factor of 3 keeps files available when one node fails',
      'The coordinator tracks chunk placement and node health',
      'Semantic search ranks passages by meaning instead of exact keywords',
    ],
    topics: ['Replication', 'Fault tolerance', 'Coordinator', 'Semantic search'],
  },
  {
    id: 2,
    name: 'replication-design.docx',
    size: '640 KB',
    status: 'ready',
    pages: 6,
    summary:
      'Describes how chunks are assigned to nodes, how the coordinator detects an offline node, and how missing replicas are rebuilt from the surviving copies.',
    insights: [
      'Heartbeats detect an offline node within seconds',
      'Re-replication restores the target replica count automatically',
    ],
    topics: ['Heartbeat', 'Re-replication', 'Chunking'],
  },
  {
    id: 3,
    name: 'benchmarks.xlsx',
    size: '1.1 MB',
    status: 'ready',
    pages: 3,
    summary:
      'Benchmark results comparing read and write throughput with one, two and three replicas, plus recovery time after a node failure.',
    insights: [
      'Writes slow down slightly as the replica count grows',
      'Reads stay fast because any healthy replica can serve them',
    ],
    topics: ['Throughput', 'Latency', 'Recovery time'],
  },
]

const PASSAGES = [
  { doc: 'AtlasFS_Report.pdf', page: 4, text: 'Each file is split into chunks and every chunk is replicated across three storage nodes for fault tolerance.' },
  { doc: 'AtlasFS_Report.pdf', page: 7, text: 'The coordinator keeps a metadata table mapping each chunk to the nodes that hold its replicas.' },
  { doc: 'replication-design.docx', page: 2, text: 'A node that misses several heartbeats is marked offline and its chunks are re-replicated to healthy nodes.' },
  { doc: 'replication-design.docx', page: 5, text: 'Reads are served from any healthy replica, which keeps the system available during a node failure.' },
  { doc: 'benchmarks.xlsx', page: 1, text: 'Write throughput decreases as the replication factor increases, while read latency remains stable.' },
  { doc: 'AtlasFS_Report.pdf', page: 10, text: 'Semantic search uses document embeddings so a query matches meaning, not only exact words.' },
]

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function craftReply(question, doc) {
  const q = question.toLowerCase()
  const name = doc ? doc.name : 'your documents'
  if (q.includes('replic')) {
    return `According to ${name}, every file is split into chunks and stored on three nodes, so reads keep working even if one node goes offline.`
  }
  if (q.includes('node') || q.includes('fail')) {
    return `When a node goes offline the coordinator marks it unavailable, serves reads from the remaining replicas and re-replicates the missing chunks.`
  }
  if (q.includes('summar')) {
    return doc && doc.summary ? doc.summary : 'Select a ready document and I will summarize it.'
  }
  return `I searched ${name} for "${question}". Connect the FastAPI chat endpoint to get grounded answers with citations from your files.`
}

export default function AIIntelligence() {
  const [docs, setDocs] = useState(SEED_DOCS)
  const [activeId, setActiveId] = useState(1)
  const [dragging, setDragging] = useState(false)
  const [query, setQuery] = useState('')
  const [messages, setMessages] = useState([
    { id: 0, role: 'assistant', text: 'Hi! Ask me anything about your documents. I can summarize, compare and find passages.' },
  ])
  const [draft, setDraft] = useState('')
  const [typing, setTyping] = useState(false)

  const inputRef = useRef(null)
  const listRef = useRef(null)
  const timers = useRef([])

  const activeDoc = docs.find((d) => d.id === activeId) || docs[0] || null

  useEffect(() => {
    const pending = timers.current
    return () => pending.forEach((t) => clearTimeout(t))
  }, [])

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight
  }, [messages, typing])

  const addFiles = (fileList) => {
    const incoming = Array.from(fileList || [])
    if (!incoming.length) return
    const created = incoming.map((f, i) => ({
      id: Date.now() + i,
      name: f.name,
      size: formatSize(f.size),
      status: 'processing',
      pages: null,
      summary: '',
      insights: [],
      topics: [],
    }))
    setDocs((prev) => [...created, ...prev])
    setActiveId(created[0].id)
    created.forEach((doc) => {
      const t = setTimeout(() => {
        setDocs((prev) =>
          prev.map((d) =>
            d.id === doc.id
              ? {
                  ...d,
                  status: 'ready',
                  pages: 1,
                  summary: `Demo summary for ${doc.name}. Connect the FastAPI summarization endpoint to replace this placeholder with a real AI summary.`,
                  insights: ['Document indexed for semantic search', 'Ready for questions in the chat panel'],
                  topics: ['Uploaded', 'Indexed'],
                }
              : d
          )
        )
      }, 1800)
      timers.current.push(t)
    })
  }

  const onDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    addFiles(e.dataTransfer.files)
  }

  const results = useMemo(() => {
    const terms = query
      .toLowerCase()
      .split(/\W+/)
      .filter((t) => t.length > 2)
    if (!terms.length) return []
    return PASSAGES.map((p) => {
      const text = p.text.toLowerCase()
      const hits = terms.reduce((sum, t) => sum + (text.includes(t) ? 1 : 0), 0)
      return { ...p, hits, score: Math.min(98, 52 + Math.round((hits / terms.length) * 40) + hits * 2) }
    })
      .filter((p) => p.hits > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 4)
  }, [query])

  const sendMessage = (e) => {
    e.preventDefault()
    const text = draft.trim()
    if (!text || typing) return
    setMessages((prev) => [...prev, { id: Date.now(), role: 'user', text }])
    setDraft('')
    setTyping(true)
    const t = setTimeout(() => {
      setMessages((prev) => [...prev, { id: Date.now() + 1, role: 'assistant', text: craftReply(text, activeDoc) }])
      setTyping(false)
    }, 900)
    timers.current.push(t)
  }

  return (
    <div className="ai">
      <div className="ai-col">
        <section className="glass ai-card">
          <div className="panel-head">
            <div>
              <h2>Upload Documents</h2>
              <p>PDF, Word, text or markdown</p>
            </div>
            <span className="badge badge-blue">Demo mode</span>
          </div>

          <div
            className={`ai-drop ${dragging ? 'drag' : ''}`}
            role="button"
            tabIndex={0}
            onClick={() => inputRef.current && inputRef.current.click()}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                if (inputRef.current) inputRef.current.click()
              }
            }}
            onDragOver={(e) => {
              e.preventDefault()
              setDragging(true)
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
          >
            <div className="ai-drop-icon">
              <Upload size={22} />
            </div>
            <strong>Drop files here or click to browse</strong>
            <span>AtlasFS will summarize and index them automatically</span>
            <input
              ref={inputRef}
              type="file"
              multiple
              accept=".pdf,.doc,.docx,.txt,.md"
              hidden
              onChange={(e) => {
                addFiles(e.target.files)
                e.target.value = ''
              }}
            />
          </div>

          <ul className="ai-docs">
            {docs.map((d) => (
              <li key={d.id}>
                <button className={`ai-doc ${d.id === activeId ? 'active' : ''}`} onClick={() => setActiveId(d.id)}>
                  <FileText size={17} />
                  <span className="ai-doc-name">
                    <strong>{d.name}</strong>
                    <small>{d.size}</small>
                  </span>
                  {d.status === 'processing' ? (
                    <span className="ai-state spin">
                      <Loader size={14} /> Analyzing
                    </span>
                  ) : (
                    <span className="ai-state ok">
                      <Check size={14} /> Ready
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="glass ai-card">
          <div className="panel-head">
            <div>
              <h2>Semantic Search</h2>
              <p>Find passages by meaning across all documents</p>
            </div>
            <Search size={18} color="var(--cyan)" />
          </div>
          <input
            className="input"
            placeholder="Try: how are node failures handled?"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <ul className="ai-results">
            {results.map((r, i) => (
              <li key={`${r.doc}-${r.page}-${i}`} className="ai-result">
                <div className="ai-result-top">
                  <span>
                    {r.doc} · p.{r.page}
                  </span>
                  <span className="badge badge-green">{r.score}% match</span>
                </div>
                <p>{r.text}</p>
              </li>
            ))}
            {query.trim() && results.length === 0 && <li className="ai-empty">No semantic matches found.</li>}
          </ul>
        </section>
      </div>

      <div className="ai-col">
        <section className="glass ai-card">
          <div className="panel-head">
            <div>
              <h2>AI Summary &amp; Insights</h2>
              <p>{activeDoc ? activeDoc.name : 'No document selected'}</p>
            </div>
            <Sparkles size={18} color="var(--violet)" />
          </div>

          {!activeDoc && <div className="ai-empty">Upload a document to see its summary.</div>}

          {activeDoc && activeDoc.status === 'processing' && (
            <div className="ai-empty">
              <Loader size={18} className="ai-spin" /> Generating summary...
            </div>
          )}

          {activeDoc && activeDoc.status === 'ready' && (
            <>
              <p className="ai-summary">{activeDoc.summary}</p>
              <div className="ai-topics">
                {activeDoc.topics.map((t) => (
                  <span key={t} className="ai-chip">
                    {t}
                  </span>
                ))}
              </div>
              <ul className="ai-insights">
                {activeDoc.insights.map((s) => (
                  <li key={s}>
                    <Lightbulb size={15} />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>

        <section className="glass ai-card ai-chat">
          <div className="panel-head">
            <div>
              <h2>Chat with Documents</h2>
              <p>Ask questions about {activeDoc ? activeDoc.name : 'your files'}</p>
            </div>
            <Bot size={18} color="var(--blue)" />
          </div>

          <div className="ai-messages" ref={listRef}>
            {messages.map((m) => (
              <div key={m.id} className={`ai-msg ${m.role}`}>
                <span className="ai-avatar">{m.role === 'user' ? <User size={14} /> : <Bot size={14} />}</span>
                <p>{m.text}</p>
              </div>
            ))}
            {typing && (
              <div className="ai-msg assistant">
                <span className="ai-avatar">
                  <Bot size={14} />
                </span>
                <p className="ai-typing">
                  <i />
                  <i />
                  <i />
                </p>
              </div>
            )}
          </div>

          <form className="ai-form" onSubmit={sendMessage}>
            <input
              className="input"
              placeholder="Ask about replication, nodes, benchmarks..."
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
            <button type="submit" className="btn btn-primary" disabled={!draft.trim() || typing} aria-label="Send message">
              <Send size={16} />
            </button>
          </form>
        </section>
      </div>
    </div>
  )
}