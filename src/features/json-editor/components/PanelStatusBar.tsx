import { CircleAlert, CircleCheck } from 'lucide-react'
import { VIEW_MODE, type ViewMode } from '../constants'
import { PANEL_STATUS } from '../helpers/panelStatus'
import type { PanelSnapshot } from '../hooks/useJsonPanel'

interface PanelStatusBarProps {
  snapshot: PanelSnapshot
  mode: ViewMode
  onGoToError: (offset: number) => void
}

export function PanelStatusBar({ snapshot, mode, onGoToError }: PanelStatusBarProps) {
  const { status, sizeLabel, isSaved } = snapshot

  return (
    <div className="flex min-h-9 shrink-0 items-center gap-3 border-t px-4 py-1.5 text-xs text-muted-foreground">
      <div role="status" className="min-w-0 flex-1">
        {status.kind === PANEL_STATUS.EMPTY && 'Paste JSON here or open a file'}
        {status.kind === PANEL_STATUS.CHECKING && 'Checking…'}
        {status.kind === PANEL_STATUS.VALID && (
          <span className="flex items-center gap-1.5 text-status-success">
            <CircleCheck className="size-3.5 shrink-0" aria-hidden />
            Valid JSON
          </span>
        )}
        {status.kind === PANEL_STATUS.INVALID && (
          <button
            type="button"
            disabled={mode === VIEW_MODE.TREE}
            className="flex cursor-pointer items-center gap-1.5 rounded-sm text-left text-status-error underline-offset-2 outline-none enabled:hover:underline focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default"
            onClick={() => onGoToError(status.error.offset)}
          >
            <CircleAlert className="size-3.5 shrink-0" aria-hidden />
            Line {status.error.line}, column {status.error.column}: {status.error.message}
          </button>
        )}
      </div>
      {!isSaved && <span>Not kept after a reload</span>}
      <span className="shrink-0 tabular-nums">{sizeLabel}</span>
    </div>
  )
}
