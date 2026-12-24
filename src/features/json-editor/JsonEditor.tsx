'use client'

import { useEffect } from 'react'
import { toast } from 'sonner'
import { useJumpShortcut } from '@/hooks/useJumpShortcut'
import { AppHeader } from './components/AppHeader'
import { CompareBar } from './components/CompareBar'
import { EditorPanel } from './components/EditorPanel'
import { PANEL_ID } from './constants'
import { useComparison } from './hooks/useComparison'
import { useFormatStyle } from './hooks/useFormatStyle'
import { useJsonPanel } from './hooks/useJsonPanel'
import { usePanelFile } from './hooks/usePanelFile'

export function JsonEditor() {
  const left = useJsonPanel(PANEL_ID.LEFT)
  const right = useJsonPanel(PANEL_ID.RIGHT)
  const leftFile = usePanelFile({ panelId: PANEL_ID.LEFT, ...left })
  const rightFile = usePanelFile({ panelId: PANEL_ID.RIGHT, ...right })
  const { formatStyle, handleFormatStyleChange } = useFormatStyle()
  const comparison = useComparison(left.snapshot, right.snapshot)
  const { differences, activeDifference } = comparison
  const { showDifferences: showLeftDifferences } = left
  const { showDifferences: showRightDifferences } = right

  useJumpShortcut(comparison.handleJump)

  useEffect(() => {
    showLeftDifferences(differences, activeDifference)
    showRightDifferences(differences, activeDifference)
  }, [differences, activeDifference, showLeftDifferences, showRightDifferences])

  function handleClearAll() {
    leftFile.handleClear()
    rightFile.handleClear()
    toast.success('Both panels and their saved copies are cleared', {
      description: 'Undo in a panel brings its text back.',
    })
  }

  return (
    <div className="flex min-h-dvh flex-col lg:h-dvh">
      <AppHeader
        isComparing={comparison.isComparing}
        onToggleCompare={comparison.handleToggle}
        onClearAll={handleClearAll}
      />
      {comparison.isComparing && (
        <CompareBar
          canCompare={comparison.canCompare}
          comparison={comparison.comparison}
          activeIndex={comparison.activeIndex}
          onJump={comparison.handleJump}
        />
      )}
      <main className="grid flex-1 gap-4 p-4 lg:min-h-0 lg:grid-cols-2">
        <EditorPanel
          panelId={PANEL_ID.LEFT}
          {...left}
          {...leftFile}
          formatStyle={formatStyle}
          onFormatStyleChange={handleFormatStyleChange}
          onCopyToOther={() => right.replaceText(left.getText())}
        />
        <EditorPanel
          panelId={PANEL_ID.RIGHT}
          {...right}
          {...rightFile}
          formatStyle={formatStyle}
          onFormatStyleChange={handleFormatStyleChange}
          onCopyToOther={() => left.replaceText(right.getText())}
        />
      </main>
    </div>
  )
}
