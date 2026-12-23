import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import type { Comparison, Difference } from '../helpers/compareJson'
import { PANEL_STATUS } from '../helpers/panelStatus'
import { jsonWorkerClient } from '../worker/jsonWorkerClient'
import type { PanelSnapshot } from './useJsonPanel'

interface ComparisonResult {
  leftText: string
  rightText: string
  comparison: Comparison
  activeIndex: number | null
}

const NO_DIFFERENCES: Difference[] = []

export function useComparison(left: PanelSnapshot, right: PanelSnapshot) {
  const [isComparing, setIsComparing] = useState(false)
  const [result, setResult] = useState<ComparisonResult | null>(null)

  const leftText = left.text
  const rightText = right.text
  const canCompare =
    left.status.kind === PANEL_STATUS.VALID && right.status.kind === PANEL_STATUS.VALID
  const shouldCompare = isComparing && canCompare

  useEffect(() => {
    if (!shouldCompare) {
      return
    }
    let isStale = false
    jsonWorkerClient.compare(leftText, rightText).then(
      (comparison) => {
        if (!isStale) setResult({ leftText, rightText, comparison, activeIndex: null })
      },
      (error: unknown) => {
        if (!isStale) toast.error('Could not compare the panels', { description: String(error) })
      },
    )
    return () => {
      isStale = true
    }
  }, [shouldCompare, leftText, rightText])

  const isCurrent = shouldCompare && result?.leftText === leftText && result.rightText === rightText
  const currentResult = isCurrent ? result : null
  const differences = currentResult?.comparison.differences ?? NO_DIFFERENCES
  const activeIndex = currentResult?.activeIndex ?? null
  const activeDifference = activeIndex === null ? null : (differences[activeIndex] ?? null)

  function handleJump(step: 1 | -1) {
    if (currentResult === null || differences.length === 0) {
      return
    }
    const startIndex = activeIndex ?? (step === 1 ? -1 : 0)
    const nextIndex = (startIndex + step + differences.length) % differences.length
    setResult({ ...currentResult, activeIndex: nextIndex })
  }

  return {
    isComparing,
    canCompare,
    comparison: currentResult?.comparison ?? null,
    differences,
    activeIndex,
    activeDifference,
    handleToggle: () => setIsComparing((current) => !current),
    handleJump,
  }
}
