import { ArrowDownAZ, FoldVertical, Redo2, Search, Undo2 } from 'lucide-react'
import { IconAction } from '@/components/IconAction'
import {
  REWRITE_ACTION,
  VIEW_MODE,
  type FormatStyle,
  type RewriteAction,
  type ViewMode,
} from '../constants'
import type { HistoryState } from '../editor/createPanelEditor'
import { PANEL_STATUS, type PanelStatus } from '../helpers/panelStatus'
import { FormatControl } from './FormatControl'
import { ViewModeSwitch } from './ViewModeSwitch'

interface PanelToolbarProps {
  mode: ViewMode
  history: HistoryState
  status: PanelStatus
  isReady: boolean
  isRewriting: boolean
  formatStyle: FormatStyle
  onModeChange: (mode: ViewMode) => void
  onRewrite: (action: RewriteAction, formatStyle: FormatStyle) => void
  onFormatStyleChange: (formatStyle: FormatStyle) => void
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
  formatStyle,
  onModeChange,
  onRewrite,
  onFormatStyleChange,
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
      <FormatControl
        formatStyle={formatStyle}
        isReady={isReady}
        cannotFormat={cannotChangeSpacing}
        onFormat={(style) => onRewrite(REWRITE_ACTION.FORMAT, style)}
        onFormatStyleChange={onFormatStyleChange}
      />
      <IconAction
        icon={FoldVertical}
        label="Minify"
        text="Minify"
        hint="Remove all spacing"
        isDisabled={cannotChangeSpacing}
        onClick={() => onRewrite(REWRITE_ACTION.MINIFY, formatStyle)}
      />
      <IconAction
        icon={ArrowDownAZ}
        label="Sort keys"
        text="Sort keys"
        hint="Sort the keys of every object from A to Z"
        isDisabled={cannotRewrite}
        onClick={() => onRewrite(REWRITE_ACTION.SORT_KEYS, formatStyle)}
      />
      <div className="ml-auto flex items-center gap-0.5">
        <IconAction icon={Search} label="Search" isDisabled={!isReady} onClick={onSearch} />
        <IconAction icon={Undo2} label="Undo" isDisabled={!history.canUndo} onClick={onUndo} />
        <IconAction icon={Redo2} label="Redo" isDisabled={!history.canRedo} onClick={onRedo} />
      </div>
    </div>
  )
}
