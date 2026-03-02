// src/hooks/useHierarchyData.js
import { useState, useCallback } from 'react'
import { RAW_DATA, jitterData } from '../data/hierarchyData.js'

/**
 * Custom hook that owns the hierarchy data state.
 * Returns [data, refreshData] where refreshData jitters leaf values.
 */
export function useHierarchyData() {
  const [data, setData] = useState(RAW_DATA)

  const refreshData = useCallback(() => {
    setData(jitterData(RAW_DATA))
  }, [])

  const resetData = useCallback(() => {
    setData(RAW_DATA)
  }, [])

  return { data, refreshData, resetData }
}