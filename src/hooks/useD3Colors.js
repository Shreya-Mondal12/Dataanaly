// src/hooks/useD3Colors.js
import { useMemo } from 'react'
import * as d3 from 'd3'
import { hierarchy } from 'd3'

export const ROOT_COLORS = ['#00d4ff', '#ff6b35', '#7c3aed', '#10b981']

/**
 * Builds a name→color map for the given hierarchy data.
 * Memoised so it only recomputes when data changes.
 */
export function useD3Colors(data) {
  return useMemo(() => {
    const map = {}
    const root = hierarchy(data).sum(d => d.value || 0)

    function walk(node, depth) {
      if (depth === 1) {
        const idx = node.parent ? node.parent.children.indexOf(node) : 0
        map[node.data.name] = ROOT_COLORS[idx % ROOT_COLORS.length]
      } else if (depth > 1) {
        const parentName  = node.ancestors()[node.depth - 1].data.name
        const parentColor = map[parentName] || '#00d4ff'
        const base = d3.color(parentColor)
        const t = node.parent
          ? node.parent.children.indexOf(node) / Math.max(node.parent.children.length, 1)
          : 0
        map[node.data.name] = d3.interpolateLab(
          base,
          d3.lab(base.l * 0.7, base.a, base.b)
        )(t * 0.5)
      }
      node.children?.forEach(c => walk(c, depth + 1))
    }

    walk(root, 0)
    return map
  }, [data])
}