import { EditorView } from '@codemirror/view'
import { parse, stringify } from 'lossless-json'
import type { Content, JSONEditorPropsOptional, MenuItem, Mode } from 'vanilla-jsoneditor'
import { INDENTATION, VIEW_MODE, type PanelId, type ViewMode } from '../constants'
import { buildTreeClassNames } from '../helpers/buildTreeClassNames'
import type { Difference } from '../helpers/compareJson'
import { scrollToOffset, showTextHighlights } from './textHighlights'
import { watchTextChanges } from './watchTextChanges'

export interface HistoryState {
  canUndo: boolean
  canRedo: boolean
}

export interface PanelEditor {
  getText: () => string
  /** The change goes into the undo history. */
  replaceText: (text: string) => void
  setMode: (mode: ViewMode) => void
  undo: () => void
  redo: () => void
  openSearch: () => void
  goToOffset: (offset: number) => void
  showDifferences: (differences: Difference[], activeDifference: Difference | null) => void
  refreshTheme: () => void
  destroy: () => void
}

interface PanelEditorOptions {
  panelId: PanelId
  container: HTMLElement
  ariaLabel: string
  initialText: string
  onTextChange: () => void
  onHistoryChange: (history: HistoryState) => void
  onModeChange: (mode: ViewMode) => void
}

const MENU_CLASS = { UNDO: 'jse-undo', REDO: 'jse-redo', SEARCH: 'jse-search' } as const
type MenuClass = (typeof MENU_CLASS)[keyof typeof MENU_CLASS]

export async function createPanelEditor(options: PanelEditorOptions): Promise<PanelEditor> {
  const { panelId, container, onTextChange, onHistoryChange, onModeChange } = options
  const { createJSONEditor } = await import('vanilla-jsoneditor')

  let mode: ViewMode = VIEW_MODE.TEXT
  let menuItems: MenuItem[] = []
  let shownDifferences: Difference[] = []
  let shownActiveDifference: Difference | null = null

  function findTextView(): EditorView | null {
    const element = container.querySelector<HTMLElement>('.cm-editor')
    return element === null ? null : EditorView.findFromDOM(element)
  }

  function findMenuButton(menuClass: MenuClass) {
    const menuItem = menuItems.find(
      (item) => 'className' in item && item.className?.split(' ').includes(menuClass) === true,
    )
    return menuItem !== undefined && 'onClick' in menuItem ? menuItem : undefined
  }

  function clickMenuButton(menuClass: MenuClass) {
    findMenuButton(menuClass)?.onClick(new MouseEvent('click'))
  }

  const props: JSONEditorPropsOptional = {
    content: { text: options.initialText },
    // The library types its modes as an enum, which only exists after the dynamic import.
    mode: mode as Mode,
    ariaLabel: options.ariaLabel,
    parser: { parse, stringify },
    indentation: INDENTATION,
    askToFormat: false,
    statusBar: false,
    maxDocumentSizeTextMode: Number.POSITIVE_INFINITY,
    onChange: onTextChange,
    onChangeMode: (newMode) => applyMode(newMode as string as ViewMode),
    // The panel has its own toolbar. The library's menu is only read for its undo, redo and search handlers.
    onRenderMenu: (items, { modal: isInsideModal }) => {
      if (isInsideModal) {
        return undefined
      }
      menuItems = items
      onHistoryChange({
        canUndo: findMenuButton(MENU_CLASS.UNDO)?.disabled === false,
        canRedo: findMenuButton(MENU_CLASS.REDO)?.disabled === false,
      })
      return []
    },
  }
  const editor = createJSONEditor({ target: container, props })

  function applyMode(newMode: ViewMode) {
    mode = newMode
    editor.updateProps({ mode: newMode as Mode })
    onModeChange(newMode)
    // The library mounts the new view after this call.
    requestAnimationFrame(() => {
      watchTyping()
      renderDifferences()
    })
  }

  function watchTyping() {
    const textView = findTextView()
    if (textView !== null) watchTextChanges(textView, onTextChange)
  }

  function getText(): string {
    // The library reports typing with a delay, so the text view itself is the newest source.
    const textView = mode === VIEW_MODE.TEXT ? findTextView() : null
    return textView?.state.doc.toString() ?? toText(editor.get())
  }

  function renderDifferences() {
    const textView = findTextView()
    if (textView === null) {
      const onClassName = buildTreeClassNames(panelId, shownDifferences, shownActiveDifference)
      editor.updateProps({ onClassName })
      return
    }
    const highlights = shownDifferences
      .filter((difference) => difference[panelId].isPresent)
      .map((difference) => ({
        from: difference[panelId].from,
        to: difference[panelId].to,
        kind: difference.kind,
        isActive: difference === shownActiveDifference,
      }))
    showTextHighlights(textView, highlights)
  }

  function scrollToActiveDifference() {
    if (shownActiveDifference === null) {
      return
    }
    const { from, path } = shownActiveDifference[panelId]
    const textView = findTextView()
    if (textView !== null) {
      scrollToOffset(textView, from)
      return
    }
    void editor.scrollTo(path)
  }

  watchTyping()

  return {
    getText,
    replaceText(text) {
      editor.update({ text })
      onTextChange()
    },
    setMode: applyMode,
    undo: () => clickMenuButton(MENU_CLASS.UNDO),
    redo: () => clickMenuButton(MENU_CLASS.REDO),
    openSearch: () => clickMenuButton(MENU_CLASS.SEARCH),
    goToOffset(offset) {
      const textView = findTextView()
      if (textView === null) {
        return
      }
      const position = Math.min(offset, textView.state.doc.length)
      textView.dispatch({ selection: { anchor: position } })
      scrollToOffset(textView, position)
      textView.focus()
    },
    showDifferences(differences, activeDifference) {
      const isNewActive = activeDifference !== shownActiveDifference
      shownDifferences = differences
      shownActiveDifference = activeDifference
      renderDifferences()
      if (isNewActive) scrollToActiveDifference()
    },
    refreshTheme: () => void editor.refresh(),
    destroy: () => void editor.destroy(),
  }
}

function toText(content: Content): string {
  if ('text' in content && content.text !== undefined) {
    return content.text
  }
  return stringify('json' in content ? content.json : undefined, null, INDENTATION) ?? ''
}
