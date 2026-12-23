import { useRef, type ChangeEvent } from 'react'
import { ArrowLeft, ArrowRight, Copy, Download, Eraser, FolderOpen } from 'lucide-react'
import { IconAction } from '@/components/IconAction'
import { PANEL_ID, PANEL_LABELS, type PanelId } from '../constants'

interface PanelFileActionsProps {
  panelId: PanelId
  fileName: string | null
  isReady: boolean
  isEmpty: boolean
  onOpen: (file: File) => void
  onSave: () => void
  onCopy: () => void
  onClear: () => void
  onCopyToOther: () => void
}

export function PanelFileActions({
  panelId,
  fileName,
  isReady,
  isEmpty,
  onOpen,
  onSave,
  onCopy,
  onClear,
  onCopyToOther,
}: PanelFileActionsProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const isLeft = panelId === PANEL_ID.LEFT

  function handleFileChange({ target }: ChangeEvent<HTMLInputElement>) {
    const file = target.files?.[0]
    if (file !== undefined) onOpen(file)
    // Without this, choosing the same file twice does nothing.
    target.value = ''
  }

  return (
    <div className="flex h-11 shrink-0 items-center gap-1 border-b pr-2 pl-4">
      <h2 className="min-w-0 flex-1 truncate text-sm font-semibold">
        {fileName ?? PANEL_LABELS[panelId]}
      </h2>
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,.geojson,.txt,application/json"
        className="hidden"
        aria-label={`File for the ${panelId} panel`}
        onChange={handleFileChange}
      />
      <IconAction
        icon={FolderOpen}
        label="Open a file"
        isDisabled={!isReady}
        onClick={() => fileInputRef.current?.click()}
      />
      <IconAction icon={Download} label="Save to a file" isDisabled={isEmpty} onClick={onSave} />
      <IconAction icon={Copy} label="Copy to the clipboard" isDisabled={isEmpty} onClick={onCopy} />
      <IconAction icon={Eraser} label="Clear this panel" isDisabled={isEmpty} onClick={onClear} />
      <IconAction
        icon={isLeft ? ArrowRight : ArrowLeft}
        // Below the large breakpoint the panels are stacked, so the arrow points down or up.
        iconClassName="max-lg:rotate-90"
        label={isLeft ? 'Copy to the right panel' : 'Copy to the left panel'}
        isDisabled={isEmpty}
        onClick={onCopyToOther}
      />
    </div>
  )
}
