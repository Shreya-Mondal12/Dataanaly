// src/components/Legend.jsx
import { ROOT_COLORS } from '../hooks/useD3Colors.js'

const fmtShort = v => v >= 1e6 ? (v/1e6).toFixed(1)+'M' : v >= 1e3 ? (v/1e3).toFixed(0)+'K' : String(v)

/**
 * Category legend with click-to-highlight support.
 *
 * Props:
 *   categories  – array of { name, value }
 *   onHighlight – (name: string) => void
 */
export default function Legend({ categories, onHighlight }) {
  return (
    <div>
      {categories.map((cat, i) => (
        <div
          key={cat.name}
          className="legend-item"
          onClick={() => onHighlight(cat.name)}
        >
          <div className="legend-dot" style={{ background: ROOT_COLORS[i % ROOT_COLORS.length] }} />
          <div className="legend-name">{cat.name}</div>
          <div className="legend-val">${fmtShort(cat.value)}</div>
        </div>
      ))}
    </div>
  )
}