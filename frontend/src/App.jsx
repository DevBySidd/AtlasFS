
import React, { useState, useEffect, useCallback } from 'react'
import { Server, Files, Layers, Activity, Menu } from 'lucide-react'
import Sidebar from './components/Sidebar.jsx'
import StatCard from './components/StatCard.jsx'
import StorageNetwork from './components/StorageNetwork.jsx'
import StorageOverview from './components/StorageOverview.jsx'
import RecentFiles from './components/RecentFiles.jsx'
import AIIntelligence from './components/AIIntelligence.jsx'
import './App.css'

const API_URL = '/api'

const TITLES = {
  overview: ['Overview', 'Live status of your distributed storage cluster'],
  files: ['My Files', 'Browse, download and manage replicated files'],
  network: ['Storage Network', 'Coordinator and storage nodes in real time'],
  ai: ['AI Intelligence', 'Summaries, semantic search and chat over your documents'],
  settings: ['Settings', 'Connection and cluster configuration'],
}

function formatSize(bytes) {
  if (!bytes) return '0 B'

  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  const index = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1
  )

  return `${(bytes / Math.pow(1024, index)).toFixed(1)} ${units[index]}`
}

function getFileType(filename = '') {
  const extension = filename.split('.').pop()?.toLowerCase()

  const types = {
    pdf: 'pdf',
    png: 'image',
    jpg: 'image',
    jpeg: 'image',
    gif: 'image',
    zip: 'archive',
    rar: 'archive',
    '7z': 'archive',
    py: 'code',
    js: 'code',
    jsx: 'code',
    java: 'code',
    cpp: 'code',
    c: 'code',
    xlsx: 'sheet',
    csv: 'sheet',
    txt: 'text',
    md: 'text',
  }

  return types[extension] || 'text'
}

function mapFile(metadata) {
  const replicaLists = Object.values(metadata.replicas || {})
  const replicaCounts = replicaLists.map((replicas) =>
    Array.isArray(replicas) ? replicas.length : 0
  )

  const minimumReplicas = replicaCounts.length
    ? Math.min(...replicaCounts)
    : 0

  return {
    id: metadata.file_id,
    name: metadata.filename,
    type: getFileType(metadata.filename),
    size: formatSize(metadata.size),
    date: '—',
    replicas: minimumReplicas,
  }
}

export default function App() {
  const [page, setPage] = useState('overview')
  const [navOpen, setNavOpen] = useState(false)
  const [nodes, setNodes] = useState([])
  const [files, setFiles] = useState([])
  const [loading, setLoading] = useState(true)
  const [backendError, setBackendError] = useState('')

  const fetchNodes = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/nodes`)

      if (!response.ok) {
        throw new Error('Failed to fetch storage nodes')
      }

      const data = await response.json()

      const mappedNodes = Object.entries(data.nodes || {}).map(
        ([nodeName, nodeData], index) => ({
          id: nodeName,
          name: nodeName.toUpperCase(),
          status: nodeData.status.toLowerCase(),
          used: 0,
          totalGB: 0,
          index: index + 1,
        })
      )

      setNodes(mappedNodes)
      setBackendError('')
    } catch (error) {
      setBackendError(error.message)
    }
  }, [])

  const fetchFiles = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/files`)

      if (!response.ok) {
        throw new Error('Failed to fetch files')
      }

      const data = await response.json()

      setFiles((data.files || []).map(mapFile))
      setBackendError('')
    } catch (error) {
      setBackendError(error.message)
    }
  }, [])

  const refreshData = useCallback(async () => {
    setLoading(true)

    await Promise.all([fetchNodes(), fetchFiles()])

    setLoading(false)
  }, [fetchNodes, fetchFiles])

  useEffect(() => {
    refreshData()

    const interval = setInterval(() => {
      fetchNodes()
    }, 5000)

    return () => clearInterval(interval)
  }, [refreshData, fetchNodes])

  const online = nodes.filter((node) => node.status === 'online').length

  const health = nodes.length
    ? Math.round((online / nodes.length) * 100)
    : 0

  const usedGB = nodes.reduce((sum, node) => sum + node.usedGB, 0)
  const totalGB = nodes.reduce((sum, node) => sum + node.totalGB, 0)

  const toggleNode = async (node) => {
    const action = node.status === 'online' ? 'offline' : 'online'

    try {
      const response = await fetch(
        `${API_URL}/nodes/${node.id}/${action}`,
        { method: 'POST' }
      )

      if (!response.ok) {
        throw new Error('Failed to change node status')
      }

      await fetchNodes()
    } catch (error) {
      setBackendError(error.message)
    }
  }

  // UPLOAD FILE
  const uploadFile = async (selectedFile) => {
    const formData = new FormData()

    formData.append('file', selectedFile)

    const response = await fetch(`${API_URL}/upload`, {
      method: 'POST',
      body: formData,
    })

    if (!response.ok) {
      let message = 'Failed to upload file'

      try {
        const errorData = await response.json()
        message = errorData.detail || message
      } catch {
        // Keep default error message
      }

      throw new Error(message)
    }

    await fetchFiles()
  }

  // DELETE FILE
  const deleteFile = async (fileId) => {
    try {
      const response = await fetch(`${API_URL}/files/${fileId}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        throw new Error('Failed to delete file')
      }

      await fetchFiles()
    } catch (error) {
      setBackendError(error.message)
    }
  }

  // DOWNLOAD FILE
  const downloadFile = async (file) => {
    try {
      const response = await fetch(`${API_URL}/download/${file.id}`)

      if (!response.ok) {
        throw new Error('Failed to download file')
      }

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)

      const link = document.createElement('a')
      link.href = url
      link.download = file.name

      document.body.appendChild(link)
      link.click()
      link.remove()

      window.URL.revokeObjectURL(url)
    } catch (error) {
      setBackendError(error.message)
    }
  }

  const navigate = (id) => {
    setPage(id)
    setNavOpen(false)
  }

  const [title, subtitle] = TITLES[page]

  return (
    <div className="app">
      <Sidebar
        active={page}
        onNavigate={navigate}
        open={navOpen}
        onClose={() => setNavOpen(false)}
        healthy={health === 100}
      />

      <main className="main">
        <header className="topbar">
          <button
            className="menu-btn"
            onClick={() => setNavOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={20} />
          </button>

          <div className="topbar-title">
            <h1>{title}</h1>
            <p>{subtitle}</p>
          </div>

          <span
            className={`badge ${
              health === 100 ? 'badge-green' : 'badge-amber'
            }`}
          >
            <Activity size={13} />
            {online}/{nodes.length} nodes online
          </span>
        </header>

        <div className="page" key={page}>
          {backendError && (
            <div className="glass" style={{ padding: 12, marginBottom: 16 }}>
              Backend connection error: {backendError}
            </div>
          )}

          {loading && (
            <div className="glass" style={{ padding: 12, marginBottom: 16 }}>
              Loading AtlasFS data...
            </div>
          )}

          {page === 'overview' && (
            <>
              <StorageNetwork
                nodes={nodes}
                onToggle={toggleNode}
                variant="hero"
                onExplore={() => navigate('network')}
              />

              <div className="stat-grid">
                <StatCard
                  icon={Server}
                  label="Total Storage Nodes"
                  value={nodes.length}
                  hint={`${online} online`}
                  accent="blue"
                />

                <StatCard
                  icon={Files}
                  label="Files Stored"
                  value={files.length}
                  hint="Across the cluster"
                  accent="violet"
                />

                <StatCard
                  icon={Layers}
                  label="Replication Factor"
                  value="3x"
                  hint="Copies per file"
                  accent="cyan"
                />

                <StatCard
                  icon={Activity}
                  label="System Health"
                  value={`${health}%`}
                  hint={health === 100 ? 'All nodes healthy' : 'Degraded'}
                  accent={health === 100 ? 'green' : 'amber'}
                />
              </div>

              <div className="split">
                <StorageOverview
                  nodes={nodes}
                  usedGB={usedGB}
                  totalGB={totalGB}
                />

                <RecentFiles
                  files={files}
                  limit={5}
                  title="Recent Files"
                  subtitle="Latest uploads"
                />
              </div>
            </>
          )}

          {page === 'files' && (
            <RecentFiles
              files={files}
              title="All Files"
              subtitle={`${files.length} files stored`}
              showActions
              onDelete={deleteFile}
              onDownload={downloadFile}
              onUpload={uploadFile}
            />
          )}

          {page === 'network' && (
            <StorageNetwork
              nodes={nodes}
              onToggle={toggleNode}
              variant="full"
            />
          )}

          {page === 'ai' && <AIIntelligence />}

          {page === 'settings' && (
            <section className="glass settings">
              <div className="panel-head">
                <div>
                  <h2>Backend Connection</h2>
                  <p>Connected through the Vite API proxy.</p>
                </div>
              </div>

              <label className="settings-label">API Proxy</label>
              <input className="input" value="/api" readOnly />

              <label className="settings-label">Backend URL</label>
              <input
                className="input"
                value="http://127.0.0.1:8000"
                readOnly
              />

              <label className="settings-label">Replication factor</label>
              <input className="input" value="3" readOnly />
            </section>
          )}
        </div>
      </main>
    </div>
  )
}
