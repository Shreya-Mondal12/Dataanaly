// src/components/Tooltip.jsx
import { useEffect, useRef } from 'react'

const fmt     = new Intl.NumberFormat('en-US').format
const fmtShort = v => v >= 1e6 ? (v/1e6).toFixed(1)+'M' : v >= 1e3 ? (v/1e3).toFixed(0)+'K' : String(v)

/**
 * A fixed-position tooltip that follows the mouse.
 * Rendered into a portal-like div at the root level in App.jsx.
 *
 * Props:
 *   node       – hovered d3 node (null = hidden)
 *   position   – { x, y } mouse coords
 *   totalValue – total for share % calculation
 */
export default function Tooltip({ node, position, totalValue }) {
  if (!node) return null

  const val  = node.value ?? 0
  const name = node.data?.name ?? '—'
  const pct  = totalValue ? (val / totalValue * 100).toFixed(1) : '0.0'

  const style = {
    left: Math.min(position.x + 14, window.innerWidth - 220),
    top:  position.y - 10,
    opacity: 1,
  }

  return (
    <div className="tooltip" style={style}>
      <div className="t-name">{name}</div>
      <div className="t-row">
        <span className="t-key">Revenue</span>
        <span className="t-val">${fmt(val)}</span>
      </div>
      <div className="t-row">
        <span className="t-key">Share</span>
        <span className="t-val">{pct}%</span>
      </div>
      <div className="t-row">
        <span className="t-key">Depth</span>
        <span className="t-val">{node.depth ?? '—'}</span>
      </div>
    </div>
  )
}