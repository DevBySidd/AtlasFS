import React from 'react'
import { HardDrive } from 'lucide-react'
import './StorageOverview.css'

export default function StorageOverview({ nodes, usedGB, totalGB }) {
  const pct = totalGB ? Math.round((usedGB / totalGB) * 100) : 0

  return (
    <section className="so glass">
      <div className="panel-head">
        <div>
          <h2>Storage Utilization</h2>
          <p>Capacity across all orbiting nodes</p>
        </div>
        <HardDrive size={18} color="var(--cyan)" />
      </div>

      <div className="so-ring-wrap">
        <div className="so-ring" style={{ '--p': `${pct * 3.6}deg` }}>
          <div className="so-ring-inner">
            <strong>{pct}%</strong>
            <span>
              {usedGB} / {totalGB} GB
            </span>
          </div>
        </div>
      </div>

      <ul className="so-list">
        {nodes.map((n) => {
          const p = n.totalGB ? Math.round((n.usedGB / n.totalGB) * 100) : 0
          return (
            <li key={n.id}>
              <div className="so-row">
                <span className="so-name">
                  <i className={`so-dot ${n.status}`} />
                  {n.name}
                </span>
                <span className="so-value">
                  {n.usedGB} GB · {p}%
                </span>
              </div>
              <div className="so-bar">
                <div style={{ width: `${p}%` }} />
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}