import { useState } from 'react'
import { toast } from 'sonner'
import { downloadTextFile } from '@/utils/downloadTextFile'
import { PANEL_LABELS, type PanelId } from '../constants'
import { toEditorText } from '../helpers/toEditorText'

interface UsePanelFileOptions {
  panelId: PanelId
  getText: () => string
  replaceText: (text: string) => void
}

export function usePanelFile({ panelId, getText, replaceText }: UsePanelFileOptions) {
  const [fileName, setFileName] = useState<string | null>(null)

  async function handleOpen(file: File) {
    try {
      replaceText(toEditorText(await file.text()))
      setFileName(file.name)
    } catch (error) {
      toast.error(`Could not open ${file.name}`, { description: String(error) })
    }
  }

  function handleSave() {
    downloadTextFile(fileName ?? `${panelId}.json`, getText())
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(getText())
      toast.success(`${PANEL_LABELS[panelId]} panel copied`)
    } catch {
      toast.error('The browser blocked the clipboard. Select the text and copy it by hand.')
    }
  }

  function handleClear() {
    replaceText('')
    setFileName(null)
  }

  return { fileName, handleOpen, handleSave, handleCopy, handleClear }
}
