// src/components/TreeChart.jsx
import { useEffect, useRef, useCallback, useImperativeHandle, forwardRef } from 'react'
import * as d3 from 'd3'

const SVG_H = 560

const TreeChart = forwardRef(function TreeChart(
  { data, colorMap, searchQuery, onHover, onSelect, onBreadcrumb },
  ref
) {
  const svgRef  = useRef(null)   // raw <svg> DOM node
  const rootRef = useRef(null)   // d3 hierarchy root (with collapse state)
  const gRef    = useRef(null)   // raw <g> DOM node  ← KEY FIX: store DOM, not Selection

  // ── Internal update ──────────────────────────────────────
  // Always call d3.select(gRef.current) fresh — never store a Selection in a ref.
  const update = useCallback(() => {
    if (!rootRef.current || !gRef.current) return

    // Wrap the stored DOM node each time
    const g = d3.select(gRef.current)

    d3.tree().nodeSize([36, 180])(rootRef.current)

    const nodes   = rootRef.current.descendants()
    const links   = rootRef.current.links()
    const xs      = nodes.map(d => d.x)
    const offsetY = SVG_H / 2 - (Math.min(...xs) + Math.max(...xs)) / 2

    // ── Links ──
    const linkSel = g.selectAll('.tree-link').data(links, d => d.target.data.name)

    linkSel.enter()
      .append('path')
      .attr('class', 'tree-link')
      .merge(linkSel)
      .transition().duration(400)
      .attr('d', d3.linkHorizontal().x(d => d.y).y(d => d.x + offsetY))

    linkSel.exit().transition().duration(300).style('opacity', 0).remove()

    // ── Nodes ──
    const nodeSel = g.selectAll('.tree-node').data(nodes, d => d.data.name)

    const enter = nodeSel.enter()
      .append('g')
      .attr('class', 'tree-node')
      .attr('transform', d => `translate(${d.y},${d.x + offsetY})`)
      .style('opacity', 0)

    enter.append('circle')
      .attr('r', 0)
      .on('click', (evt, d) => {
        if (d._children)      { d.children = d._children; d._children = null }
        else if (d.children)  { d._children = d.children; d.children  = null }
        onSelect(d)
        onBreadcrumb(d.ancestors().reverse().map(n => n.data.name))
        update()
      })
      .on('mouseover', (evt, d) => onHover(d, evt))
      .on('mousemove', (evt, d) => onHover(d, evt))
      .on('mouseout',  ()       => onHover(null, null))

    enter.append('text').attr('dy', '0.31em').attr('font-size', '11px')

    const upd = enter.merge(nodeSel)

    upd.transition().duration(400)
      .attr('transform', d => `translate(${d.y},${d.x + offsetY})`)
      .style('opacity', 1)

    upd.select('circle').transition().duration(400)
      .attr('r',      d => d.depth === 0 ? 10 : (d.children || d._children ? 8 : 5))
      .attr('stroke', d => colorMap[d.data.name] || '#00d4ff')
      .attr('fill',   d => d.children ? (colorMap[d.data.name] || '#00d4ff') : '#080c14')

    upd.select('text')
      .attr('x',            d => (d.children || d._children) ? -12 : 10)
      .attr('text-anchor',  d => (d.children || d._children) ? 'end' : 'start')
      .attr('fill',         d => colorMap[d.data.name] || 'var(--text)')
      .text(d => d.data.name)

    nodeSel.exit().transition().duration(300).style('opacity', 0).remove()
  }, [colorMap, onHover, onSelect, onBreadcrumb])

  // ── Expose expand / collapse to parent ───────────────────
  useImperativeHandle(ref, () => ({
    expandAll() {
      rootRef.current?.descendants().forEach(d => {
        if (d._children) { d.children = d._children; d._children = null }
      })
      update()
    },
    collapseAll() {
      rootRef.current?.descendants().forEach(d => {
        if (d.depth > 0 && d.children) { d._children = d.children; d.children = null }
      })
      update()
    },
  }), [update])

  // ── Full redraw ──────────────────────────────────────────
  const draw = useCallback(() => {
    if (!svgRef.current || !data) return

    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    // Append <g> and store the raw DOM node (NOT the D3 selection)
    const gSelection = svg.append('g').attr('transform', 'translate(40,0)')
    gRef.current = gSelection.node()   // ← raw DOM node stored here

    // Zoom behaviour references the DOM node via d3.select each time
    const zoom = d3.zoom()
      .scaleExtent([0.3, 3])
      .on('zoom', evt => d3.select(gRef.current).attr('transform', evt.transform))
    svg.call(zoom)

    // Build hierarchy with depth ≥ 2 collapsed
    rootRef.current = d3.hierarchy(data).sum(d => d.value || 0)
    rootRef.current.descendants().forEach(d => {
      if (d.depth >= 2 && d.children) {
        d._children = d.children
        d.children  = null
      }
    })

    update()
  }, [data, update])

  // Redraw on data / colorMap change
  useEffect(() => { draw() }, [draw])

  // Search filter — wraps DOM node fresh each time
  useEffect(() => {
    if (!gRef.current) return
    d3.select(gRef.current).selectAll('.tree-node').style('opacity', d => {
      if (!searchQuery) return 1
      return d.data.name.toLowerCase().includes(searchQuery.toLowerCase()) ? 1 : 0.15
    })
  }, [searchQuery])

  // ResizeObserver for responsive redraws
  useEffect(() => {
    if (!svgRef.current) return
    const ro = new ResizeObserver(draw)
    ro.observe(svgRef.current)
    return () => ro.disconnect()
  }, [draw])

  return <svg ref={svgRef} className="viz-svg" />
})

export default TreeChart