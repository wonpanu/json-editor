import { ArrowDownAZ, Redo2, Search, Undo2 } from 'lucide-react'
import { IconAction } from '@/components/IconAction'
import { VIEW_MODE, type JsonLayout, type ViewMode } from '../constants'
import type { HistoryState } from '../editor/createPanelEditor'
import { PANEL_STATUS, type PanelStatus } from '../helpers/panelStatus'
import { LayoutButtons } from './LayoutButtons'
import { ViewModeSwitch } from './ViewModeSwitch'

interface PanelToolbarProps {
  mode: ViewMode
  history: HistoryState
  status: PanelStatus
  isReady: boolean
  isRewriting: boolean
  appliedLayout: JsonLayout | null
  onModeChange: (mode: ViewMode) => void
  onLayout: (layout: JsonLayout) => void
  onSortKeys: () => void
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
  appliedLayout,
  onModeChange,
  onLayout,
  onSortKeys,
  onSearch,
  onUndo,
  onRedo,
}: PanelToolbarProps) {
  const isValid = status.kind === PANEL_STATUS.VALID
  // A layout clicked during a check is applied when the check passes.
  const canBeLaidOut = isValid || status.kind === PANEL_STATUS.CHECKING
  // Spacing only exists in the text view.
  const cannotChangeLayout = !canBeLaidOut || mode === VIEW_MODE.TREE

  return (
    <div
      role="toolbar"
      aria-label="Edit"
      className="flex min-h-11 shrink-0 flex-wrap items-center gap-x-2 gap-y-1.5 border-b px-2 py-1.5"
    >
      <ViewModeSwitch mode={mode} isDisabled={!isReady} onModeChange={onModeChange} />
      <div className="order-last flex basis-full items-center gap-1 @min-[38rem]:order-none @min-[38rem]:basis-auto @min-[38rem]:border-l @min-[38rem]:pl-2">
        <LayoutButtons
          appliedLayout={appliedLayout}
          isDisabled={cannotChangeLayout}
          onLayout={onLayout}
        />
        <IconAction
          icon={ArrowDownAZ}
          label="Sort keys"
          text="Sort keys"
          hint="Sort the keys of every object from A to Z"
          isDisabled={!isValid || isRewriting}
          onClick={onSortKeys}
        />
      </div>
      <div className="ml-auto flex items-center gap-0.5">
        <IconAction icon={Search} label="Search" isDisabled={!isReady} onClick={onSearch} />
        <IconAction icon={Undo2} label="Undo" isDisabled={!history.canUndo} onClick={onUndo} />
        <IconAction icon={Redo2} label="Redo" isDisabled={!history.canRedo} onClick={onRedo} />
      </div>
    </div>
  )
}
