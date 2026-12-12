
import React from 'react'
import {
  LayoutDashboard,
  Files,
  Network,
  Sparkles,
  Settings,
  Database,
  X,
  HardDrive,
  ChevronRight
} from 'lucide-react'

import './Sidebar.css'

const NAV = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'files', label: 'My Files', icon: Files },
  { id: 'network', label: 'Storage Network', icon: Network },
  { id: 'ai', label: 'AI Intelligence', icon: Sparkles },
  { id: 'settings', label: 'Settings', icon: Settings },
]

export default function Sidebar({
  active = 'overview',
  onNavigate = () => {},
  open = false,
  onClose = () => {},
  healthy = true,
}) {
  return (
    <>
      <div
        className={`sb-overlay ${open ? 'show' : ''}`}
        onClick={onClose}
      />

      <aside className={`sidebar ${open ? 'open' : ''}`}>
        {/* Brand */}
        <div className="sb-brand">
          <div className="sb-logo">
            <Database size={20} />
          </div>

          <div className="sb-brand-text">
            <strong>AtlasFS</strong>
            <span>Distributed Storage</span>
          </div>

          <button
            className="sb-close"
            onClick={onClose}
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="sb-nav">
          <div className="sb-section-label">WORKSPACE</div>

          {NAV.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              className={`sb-item ${active === id ? 'active' : ''}`}
              onClick={() => {
                onNavigate(id)
                onClose()
              }}
            >
              <Icon size={18} />

              <span>{label}</span>

              {active === id && (
                <ChevronRight size={15} className="sb-arrow" />
              )}
            </button>
          ))}
        </nav>

        {/* Bottom */}
        <div className="sb-bottom">
          <div className="sb-status">
            <div className={`sb-dot ${healthy ? 'healthy' : 'offline'}`} />

            <div>
              <strong>{healthy ? 'System Operational' : 'System Offline'}</strong>
              <span>AtlasFS Network</span>
            </div>
          </div>

          <div className="sb-profile">
            <div className="sb-avatar">S</div>

            <div className="sb-profile-info">
              <strong>Admin</strong>
              <span>Storage Administrator</span>
            </div>

            <Settings size={17} />
          </div>
        </div>
      </aside>
    </>
  )
}
