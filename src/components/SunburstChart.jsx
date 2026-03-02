// src/components/SunburstChart.jsx
import { useEffect, useRef, useCallback } from 'react'
import * as d3 from 'd3'

/**
 * Zoomable sunburst chart rendered with D3 into an SVG ref.
 *
 * Props:
 *   data        – raw hierarchy JSON
 *   colorMap    – name→color from useD3Colors
 *   searchQuery – string to dim non-matching arcs
 *   highlight   – category name to highlight (null = all visible)
 *   onHover     – (node | null, event) => void
 *   onSelect    – (node) => void
 *   onBreadcrumb– (crumbs: string[]) => void
 */
export default function SunburstChart({
  data, colorMap, searchQuery, highlight,
  onHover, onSelect, onBreadcrumb,
}) {
  const svgRef  = useRef(null)
  const zoomRef = useRef(null)   // currently zoomed node

  const draw = useCallback(() => {
    if (!svgRef.current || !data) return
    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()
    zoomRef.current = null

    const W = svgRef.current.clientWidth || 700
    const H = 560
    const R = Math.min(W, H) / 2 - 20

    const g = svg.append('g').attr('transform', `translate(${W / 2},${H / 2})`)

    const root = d3.hierarchy(data)
      .sum(d => d.value || 0)
      .sort((a, b) => b.value - a.value)

    d3.partition().size([2 * Math.PI, R])(root)

    const arc = d3.arc()
      .startAngle(d => d.x0)
      .endAngle(d => d.x1)
      .innerRadius(d => (d.y0 === 0 ? 0 : d.y0 + 2))
      .outerRadius(d => d.y1 - 2)
      .cornerRadius(3)

    // Centre circle + label
    g.append('circle')
      .attr('r', root.y1 * 0.75)
      .attr('fill', '#080c14')
      .attr('stroke', 'var(--border)')

    const total = root.value
    const fmtC  = v => v >= 1e6 ? (v/1e6).toFixed(1)+'M' : (v/1e3).toFixed(0)+'K'
    const cl = g.append('text').attr('text-anchor', 'middle').attr('pointer-events', 'none')
    cl.append('tspan').attr('x', 0).attr('dy', '-0.3em')
      .attr('font-size', '15px').attr('fill', 'var(--muted)').text('Total')
    cl.append('tspan').attr('x', 0).attr('dy', '1.6em')
      .attr('font-size', '16px').attr('fill', 'var(--accent)').attr('font-weight', '900')
      .text(`$ ${fmtC(total)}`)

    // Arc paths
    const paths = g.selectAll('.arc-path')
      .data(root.descendants().filter(d => d.depth > 0))
      .join('path')
      .attr('class', 'arc-path')
      .attr('d', arc)
      .attr('fill', d => colorMap[d.data.name] || '#00d4ff')
      .attr('opacity', 0)
      .on('mouseover', (evt, d) => onHover(d, evt))
      .on('mousemove', (evt, d) => onHover(d, evt))
      .on('mouseout',  ()       => onHover(null, null))
      .on('click', (evt, d) => {
        onSelect(d)
        onBreadcrumb(d.ancestors().reverse().map(n => n.data.name))
        // Zoom
        const isZoomingOut = zoomRef.current === d
        const target = isZoomingOut ? root : d
        zoomRef.current = isZoomingOut ? null : d

        // Hide total on zoom in, restore on zoom back out to root
        cl.transition().duration(200).attr('opacity', isZoomingOut ? 1 : 0)

        const x = d3.scaleLinear().domain([target.x0, target.x1]).range([0, 2 * Math.PI])
        const y = d3.scaleLinear().domain([target.y0, R]).range([target.y0 ? 20 : 0, R])
        paths.transition().duration(500).attrTween('d', node => {
          const na = d3.arc()
            .startAngle(x(node.x0)).endAngle(x(node.x1))
            .innerRadius(node.depth === 0 ? 0 : y(node.y0) + 2)
            .outerRadius(y(node.y1) - 2).cornerRadius(3)
          return () => na(node)
        })
      })

    paths.transition().duration(600).delay((_, i) => i * 7).attr('opacity', 1)

    // Labels for wide arcs
    g.selectAll('.arc-label')
      .data(root.descendants().filter(d => d.depth > 0 && (d.x1 - d.x0) > 0.18))
      .join('text')
      .attr('class', 'arc-label')
      .attr('transform', d => {
        const a = (d.x0 + d.x1) / 2
        const r = (d.y0 + d.y1) / 2
        return `translate(${Math.cos(a - Math.PI / 2) * r},${Math.sin(a - Math.PI / 2) * r}) rotate(${a * 180 / Math.PI - 90})`
      })
      .attr('text-anchor', 'middle')
      .attr('font-size', d => d.depth === 1 ? '11px' : '9px')
      .attr('fill', '#fff')
      .attr('opacity', 0.85)
      .attr('pointer-events', 'none')
      .text(d => d.data.name.length > 10 ? d.data.name.slice(0, 9) + '…' : d.data.name)

  }, [data, colorMap, onHover, onSelect, onBreadcrumb])

  // Redraw when data/colors change
  useEffect(() => { draw() }, [draw])

  // Apply search filter reactively
  useEffect(() => {
    if (!svgRef.current) return
    d3.select(svgRef.current).selectAll('.arc-path').attr('opacity', d => {
      if (!searchQuery && !highlight) return 1
      if (searchQuery && !d.data.name.toLowerCase().includes(searchQuery.toLowerCase())) return 0.1
      if (highlight && !d.ancestors().some(a => a.data.name === highlight)) return 0.12
      return 1
    })
    // Auto-clear highlight
    let timer
    if (highlight) timer = setTimeout(() => {
      d3.select(svgRef.current).selectAll('.arc-path').attr('opacity', 1)
    }, 1500)
    return () => clearTimeout(timer)
  }, [searchQuery, highlight])

  // Resize
  useEffect(() => {
    const ro = new ResizeObserver(draw)
    if (svgRef.current) ro.observe(svgRef.current)
    return () => ro.disconnect()
  }, [draw])

  return <svg ref={svgRef} className="viz-svg" />
}