// src/App.jsx – root component, composes everything
import { useState, useCallback, useRef, useMemo } from 'react'
import * as d3 from 'd3'
import './App.css'

import { useHierarchyData }  from './hooks/useHierarchyData.js'
import { useD3Colors }       from './hooks/useD3Colors.js'

import StatsBar      from './components/StatsBar.jsx'
import Legend        from './components/Legend.jsx'
import NodeDetail    from './components/NodeDetail.jsx'
import Tooltip       from './components/Tooltip.jsx'
import SunburstChart from './components/SunburstChart.jsx'
import TreeChart     from './components/TreeChart.jsx'

export default function App() {
  // ── Data & colors ────────────────────────────────────────
  const { data, refreshData } = useHierarchyData()
  const colorMap              = useD3Colors(data)

  // ── View state ───────────────────────────────────────────
  const [view, setView]           = useState('sunburst')   // 'sunburst' | 'tree'
  const [updating, setUpdating]   = useState(false)

  // ── Interaction state ────────────────────────────────────
  const [hoveredNode, setHoveredNode]   = useState(null)
  const [mousePos, setMousePos]         = useState({ x: 0, y: 0 })
  const [selectedNode, setSelectedNode] = useState(null)
  const [breadcrumb, setBreadcrumb]     = useState(['root'])
  const [searchQuery, setSearchQuery]   = useState('')
  const [highlight, setHighlight]       = useState(null)

  // ── Refs ─────────────────────────────────────────────────
  const treeRef = useRef(null)   // exposes expandAll / collapseAll

  // ── Derived stats ─────────────────────────────────────────
  const { totalValue, categoryCount, nodeCount, categories } = useMemo(() => {
    const root = d3.hierarchy(data).sum(d => d.value || 0)
    return {
      totalValue:    root.value,
      categoryCount: data.children?.length ?? 0,
      nodeCount:     root.descendants().length,
      categories:    root.children?.map(c => ({ name: c.data.name, value: c.value })) ?? [],
    }
  }, [data])

  // ── Handlers ─────────────────────────────────────────────
  const handleHover = useCallback((node, evt) => {
    setHoveredNode(node)
    if (evt) setMousePos({ x: evt.clientX, y: evt.clientY })
  }, [])

  const handleSelect    = useCallback(node => setSelectedNode(node), [])
  const handleBreadcrumb = useCallback(crumbs => setBreadcrumb(crumbs), [])

  const handleUpdate = () => {
    refreshData()
    setUpdating(true)
    setTimeout(() => setUpdating(false), 650)
  }

  const handleReset = () => {
    setBreadcrumb(['root'])
    setSelectedNode(null)
    setSearchQuery('')
    setHighlight(null)
  }

  const handleHighlight = useCallback(name => {
    setHighlight(name)
    setTimeout(() => setHighlight(null), 1600)
  }, [])

  // ── Breadcrumb JSX ────────────────────────────────────────
  const breadcrumbJSX = breadcrumb.map((c, i) =>
    i === breadcrumb.length - 1
      ? <span key={c}>{c}</span>
      : <span key={c} style={{ color: 'var(--muted)' }}>{c} › </span>
  )

  // ── Render ────────────────────────────────────────────────
  return (
    <div className="app">

      {/* Header */}
      <header className="header">
        <div className="header-left">
          <h1>Product Sales Hierarchy</h1>
          <p> Interactive visualization </p>
        </div>
        <StatsBar
          totalValue={totalValue}
          categoryCount={categoryCount}
          nodeCount={nodeCount}
        />
      </header>

      {/* View switcher */}
      <div className="view-tabs">
        <button
          className={`tab-btn ${view === 'sunburst' ? 'active' : ''}`}
          onClick={() => { setView('sunburst'); handleReset() }}
        >◎ Sunburst</button>
        <button
          className={`tab-btn ${view === 'tree' ? 'active' : ''}`}
          onClick={() => { setView('tree'); handleReset() }}
        >⬡ Tree</button>
      </div>

      {/* Main layout */}
      <div className="viz-layout">

        {/* Chart card */}
        <div className={`viz-card ${updating ? 'updating' : ''}`}>
          <div className="controls">
            <button className="ctrl-btn" onClick={handleReset}>⟳ Reset</button>
            <button className="ctrl-btn" onClick={() => treeRef.current?.expandAll()}
              disabled={view !== 'tree'} style={{ opacity: view === 'tree' ? 1 : 0.4 }}>
              ↔ Expand All
            </button>
            <button className="ctrl-btn" onClick={() => treeRef.current?.collapseAll()}
              disabled={view !== 'tree'} style={{ opacity: view === 'tree' ? 1 : 0.4 }}>
              ↕ Collapse
            </button>
            <button className="ctrl-btn" onClick={handleUpdate}>⟲ Update Data</button>
          </div>

          <div className="breadcrumb">{breadcrumbJSX}</div>

          {view === 'sunburst' ? (
            <SunburstChart
              key={JSON.stringify(data)}   /* re-mount on data change */
              data={data}
              colorMap={colorMap}
              searchQuery={searchQuery}
              highlight={highlight}
              onHover={handleHover}
              onSelect={handleSelect}
              onBreadcrumb={handleBreadcrumb}
            />
          ) : (
            <TreeChart
              key={JSON.stringify(data)}
              ref={treeRef}
              data={data}
              colorMap={colorMap}
              searchQuery={searchQuery}
              onHover={handleHover}
              onSelect={handleSelect}
              onBreadcrumb={handleBreadcrumb}
            />
          )}
        </div>

        {/* Sidebar */}
        <div className="sidebar">
          <div className="panel">
            <div className="panel-title">// Search Nodes</div>
            <input
              type="text"
              className="search-input"
              placeholder="Search category..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="panel">
            <div className="panel-title">// Category Legend</div>
            <Legend categories={categories} onHighlight={handleHighlight} />
          </div>

          <div className="panel">
            <div className="panel-title">// Node Details</div>
            <NodeDetail node={selectedNode} totalValue={totalValue} />
          </div>
        </div>

      </div>

      {/* Tooltip */}
      <Tooltip node={hoveredNode} position={mousePos} totalValue={totalValue} />

    </div>
  )
}