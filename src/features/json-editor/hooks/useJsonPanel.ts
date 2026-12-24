import { useCallback, useEffect, useRef, useState } from 'react'
import { useTheme } from 'next-themes'
import { formatByteSize } from '@/utils/formatByteSize'
import { PANEL_LABELS, VIEW_MODE, type PanelId, type ViewMode } from '../constants'
import { createPanelEditor, type HistoryState, type PanelEditor } from '../editor/createPanelEditor'
import type { Difference } from '../helpers/compareJson'
import { PANEL_STATUS, toPanelStatus, type PanelStatus } from '../helpers/panelStatus'
import { readSavedText, saveText } from '../helpers/savedText'
import { jsonWorkerClient } from '../worker/jsonWorkerClient'
import { usePanelRewrite } from './usePanelRewrite'

export interface PanelSnapshot {
  text: string
  status: PanelStatus
  sizeLabel: string
  isSaved: boolean
}

const CHECK_DELAY_MS = 300
const EMPTY_SNAPSHOT: PanelSnapshot = {
  text: '',
  status: { kind: PANEL_STATUS.EMPTY },
  sizeLabel: formatByteSize(0),
  isSaved: true,
}

export function useJsonPanel(panelId: PanelId) {
  const containerRef = useRef<HTMLDivElement>(null)
  const editorRef = useRef<PanelEditor | null>(null)
  const latestCheckRef = useRef(0)
  const [isReady, setIsReady] = useState(false)
  const [mode, setMode] = useState<ViewMode>(VIEW_MODE.TEXT)
  const [history, setHistory] = useState<HistoryState>({ canUndo: false, canRedo: false })
  const [snapshot, setSnapshot] = useState<PanelSnapshot>(EMPTY_SNAPSHOT)
  const { resolvedTheme } = useTheme()
  const getText = useCallback(() => editorRef.current?.getText() ?? '', [])
  const replaceText = useCallback((text: string) => editorRef.current?.replaceText(text), [])
  const {
    handleTextChange: trackTextChange,
    handleTextChecked: trackCheckedText,
    ...rewrite
  } = usePanelRewrite({ getText, replaceText })

  const checkText = useCallback(async () => {
    latestCheckRef.current += 1
    const checkId = latestCheckRef.current
    const text = getText()
    const isSaved = saveText(window.localStorage, panelId, text)
    const isBlank = text.trim() === ''
    const error = isBlank ? null : await jsonWorkerClient.findError(text)
    if (checkId !== latestCheckRef.current) {
      return
    }
    const sizeLabel = formatByteSize(new Blob([text]).size)
    const status = toPanelStatus(text, error)
    setSnapshot({ text, status, sizeLabel, isSaved })
    trackCheckedText({ text, isValid: status.kind === PANEL_STATUS.VALID })
  }, [panelId, getText, trackCheckedText])

  useEffect(() => {
    const container = containerRef.current
    if (container === null) {
      return
    }
    let isDisposed = false
    let checkTimer: number | undefined

    function handleTextChange() {
      latestCheckRef.current += 1
      trackTextChange()
      setSnapshot((current) =>
        current.status.kind === PANEL_STATUS.CHECKING
          ? current
          : { ...current, status: { kind: PANEL_STATUS.CHECKING } },
      )
      window.clearTimeout(checkTimer)
      checkTimer = window.setTimeout(checkText, CHECK_DELAY_MS)
    }

    async function startEditor(target: HTMLElement) {
      const editor = await createPanelEditor({
        panelId,
        container: target,
        ariaLabel: `${PANEL_LABELS[panelId]} JSON text. Press Escape, then Tab, to leave the editor.`,
        initialText: readSavedText(window.localStorage, panelId),
        onTextChange: handleTextChange,
        onHistoryChange: setHistory,
        onModeChange: setMode,
      })
      if (isDisposed) {
        editor.destroy()
        return
      }
      editorRef.current = editor
      setIsReady(true)
      void checkText()
    }
    void startEditor(container)

    return () => {
      isDisposed = true
      window.clearTimeout(checkTimer)
      editorRef.current?.destroy()
      editorRef.current = null
    }
  }, [panelId, checkText, trackTextChange])

  useEffect(() => {
    editorRef.current?.refreshTheme()
  }, [resolvedTheme])

  const showDifferences = useCallback(
    (differences: Difference[], activeDifference: Difference | null) =>
      editorRef.current?.showDifferences(differences, activeDifference),
    [],
  )

  return {
    containerRef,
    isReady,
    mode,
    history,
    snapshot,
    getText,
    replaceText,
    showDifferences,
    ...rewrite,
    handleModeChange: (newMode: ViewMode) => editorRef.current?.setMode(newMode),
    handleUndo: () => editorRef.current?.undo(),
    handleRedo: () => editorRef.current?.redo(),
    handleSearch: () => editorRef.current?.openSearch(),
    handleGoToError: (offset: number) => editorRef.current?.goToOffset(offset),
  }
}
