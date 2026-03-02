// src/components/StatsBar.jsx

const fmtShort = v => v >= 1e6 ? (v/1e6).toFixed(1)+'M' : v >= 1e3 ? (v/1e3).toFixed(0)+'K' : String(v)

/**
 * Three stat chips: total revenue, category count, node count.
 *
 * Props:
 *   totalValue    – number
 *   categoryCount – number
 *   nodeCount     – number
 */
export default function StatsBar({ totalValue, categoryCount, nodeCount }) {
  const chips = [
    { val: `$${fmtShort(totalValue)}`, lbl: 'Total Revenue' },
    { val: categoryCount,              lbl: 'Categories'     },
    { val: nodeCount,                  lbl: 'Nodes'          },
  ]

  return (
    <div className="stats-row">
      {chips.map(c => (
        <div key={c.lbl} className="stat-chip">
          <div className="val">{c.val}</div>
          <div className="lbl">{c.lbl}</div>
        </div>
      ))}
    </div>
  )
}