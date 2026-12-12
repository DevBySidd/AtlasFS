import React from 'react'
import './StatCard.css'

export default function StatCard({ icon: Icon, label, value, hint, accent = 'blue' }) {
  return (
    <div className={`stat glass stat-${accent}`}>
      <div className="stat-icon">
        <Icon size={20} />
      </div>
      <div className="stat-body">
        <span className="stat-label">{label}</span>
        <strong className="stat-value">{value}</strong>
        <span className="stat-hint">{hint}</span>
      </div>
    </div>
  )
}