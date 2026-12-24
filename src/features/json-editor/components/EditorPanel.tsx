import type { RefObject } from 'react'
import {
  PANEL_LABELS,
  type FormatStyle,
  type PanelId,
  type RewriteAction,
  type ViewMode,
} from '../constants'
import type { HistoryState } from '../editor/createPanelEditor'
import type { PanelSnapshot } from '../hooks/useJsonPanel'
import { PanelFileActions } from './PanelFileActions'
import { PanelStatusBar } from './PanelStatusBar'
import { PanelToolbar } from './PanelToolbar'

interface EditorPanelProps {
  panelId: PanelId
  containerRef: RefObject<HTMLDivElement | null>
  isReady: boolean
  isRewriting: boolean
  mode: ViewMode
  history: HistoryState
  snapshot: PanelSnapshot
  fileName: string | null
  formatStyle: FormatStyle
  handleRewrite: (action: RewriteAction, formatStyle: FormatStyle) => void
  handleModeChange: (mode: ViewMode) => void
  handleUndo: () => void
  handleRedo: () => void
  handleSearch: () => void
  handleGoToError: (offset: number) => void
  handleOpen: (file: File) => void
  handleSave: () => void
  handleCopy: () => void
  handleClear: () => void
  onCopyToOther: () => void
  onFormatStyleChange: (formatStyle: FormatStyle) => void
}

export function EditorPanel({
  panelId,
  containerRef,
  isReady,
  isRewriting,
  mode,
  history,
  snapshot,
  fileName,
  formatStyle,
  handleRewrite,
  handleModeChange,
  handleUndo,
  handleRedo,
  handleSearch,
  handleGoToError,
  handleOpen,
  handleSave,
  handleCopy,
  handleClear,
  onCopyToOther,
  onFormatStyleChange,
}: EditorPanelProps) {
  return (
    <section
      aria-label={`${PANEL_LABELS[panelId]} panel`}
      aria-busy={!isReady || isRewriting}
      className="@container flex h-[75dvh] min-w-0 flex-col overflow-hidden rounded-xl border bg-card shadow-sm lg:h-auto lg:min-h-0"
    >
      <PanelFileActions
        panelId={panelId}
        fileName={fileName}
        isReady={isReady}
        isEmpty={snapshot.text === ''}
        onOpen={handleOpen}
        onSave={handleSave}
        onCopy={handleCopy}
        onClear={handleClear}
        onCopyToOther={onCopyToOther}
      />
      <PanelToolbar
        mode={mode}
        history={history}
        status={snapshot.status}
        isReady={isReady}
        isRewriting={isRewriting}
        formatStyle={formatStyle}
        onModeChange={handleModeChange}
        onRewrite={handleRewrite}
        onFormatStyleChange={onFormatStyleChange}
        onSearch={handleSearch}
        onUndo={handleUndo}
        onRedo={handleRedo}
      />
      <div ref={containerRef} className="flex min-h-0 flex-1 flex-col" />
      <PanelStatusBar snapshot={snapshot} mode={mode} onGoToError={handleGoToError} />
    </section>
  )
}
