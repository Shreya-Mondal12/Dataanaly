// src/components/NodeDetail.jsx

const fmt      = new Intl.NumberFormat('en-US').format
const fmtShort = v => v >= 1e6 ? (v/1e6).toFixed(1)+'M' : v >= 1e3 ? (v/1e3).toFixed(0)+'K' : String(v)

/**
 * Shows detailed metrics for the currently selected node.
 *
 * Props:
 *   node       – selected d3 node (null = placeholder)
 *   totalValue – for share % calc
 */
export default function NodeDetail({ node, totalValue }) {
  if (!node) {
    return <p className="node-detail" style={{ color: 'var(--muted)' }}>Click a node to inspect details</p>
  }

  const name     = node.data?.name ?? '—'
  const val      = node.value ?? 0
  const children = node.children ?? []
  const pct      = totalValue ? (val / totalValue * 100).toFixed(1) : '0.0'

  return (
    <div className="node-detail">
      <div className="nd-name">{name}</div>
      <div className="nd-row"><span>Revenue</span><span className="nd-val">${fmt(val)}</span></div>
      <div className="nd-row"><span>Share</span><span className="nd-val">{pct}%</span></div>
      <div className="nd-row"><span>Sub-nodes</span><span className="nd-val">{children.length}</span></div>
      <div className="nd-row"><span>Depth</span><span className="nd-val">{node.depth}</span></div>

      {children.length > 0 && (
        <div className="nd-children">
          {children.map(c => (
            <div key={c.data.name} className="nd-child-row">
              <span className="nd-child-name">{c.data.name}</span>
              <span>${fmtShort(c.value)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}