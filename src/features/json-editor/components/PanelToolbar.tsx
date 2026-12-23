import { AlignLeft, ArrowDownAZ, FoldVertical, Redo2, Search, Undo2 } from 'lucide-react'
import { IconAction } from '@/components/IconAction'
import { REWRITE_ACTION, VIEW_MODE, type RewriteAction, type ViewMode } from '../constants'
import type { HistoryState } from '../editor/createPanelEditor'
import { PANEL_STATUS, type PanelStatus } from '../helpers/panelStatus'
import { ViewModeSwitch } from './ViewModeSwitch'

interface PanelToolbarProps {
  mode: ViewMode
  history: HistoryState
  status: PanelStatus
  isReady: boolean
  isRewriting: boolean
  onModeChange: (mode: ViewMode) => void
  onRewrite: (action: RewriteAction) => void
  onSearch: () => void
  onUndo: () => void
  onRedo: () => void
}

export function PanelToolbar({
  mode,
  history,
  status,
  isReady,
  isRewriting,
  onModeChange,
  onRewrite,
  onSearch,
  onUndo,
  onRedo,
}: PanelToolbarProps) {
  const cannotRewrite = status.kind !== PANEL_STATUS.VALID || isRewriting
  // Spacing only exists in the text view.
  const cannotChangeSpacing = cannotRewrite || mode === VIEW_MODE.TREE

  return (
    <div
      role="toolbar"
      aria-label="Edit"
      className="flex min-h-11 shrink-0 flex-wrap items-center gap-0.5 border-b px-2 py-1.5"
    >
      <ViewModeSwitch mode={mode} isDisabled={!isReady} onModeChange={onModeChange} />
      <IconAction
        icon={AlignLeft}
        label="Format"
        text="Format"
        hint="Format with line breaks and indentation"
        isDisabled={cannotChangeSpacing}
        onClick={() => onRewrite(REWRITE_ACTION.FORMAT)}
      />
      <IconAction
        icon={FoldVertical}
        label="Minify"
        text="Minify"
        hint="Remove all spacing"
        isDisabled={cannotChangeSpacing}
        onClick={() => onRewrite(REWRITE_ACTION.MINIFY)}
      />
      <IconAction
        icon={ArrowDownAZ}
        label="Sort keys"
        text="Sort keys"
        hint="Sort the keys of every object from A to Z"
        isDisabled={cannotRewrite}
        onClick={() => onRewrite(REWRITE_ACTION.SORT_KEYS)}
      />
      <div className="ml-auto flex items-center gap-0.5">
        <IconAction icon={Search} label="Search" isDisabled={!isReady} onClick={onSearch} />
        <IconAction icon={Undo2} label="Undo" isDisabled={!history.canUndo} onClick={onUndo} />
        <IconAction icon={Redo2} label="Redo" isDisabled={!history.canRedo} onClick={onRedo} />
      </div>
    </div>
  )
}
