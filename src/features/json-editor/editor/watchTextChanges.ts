import { StateEffect } from '@codemirror/state'
import { EditorView } from '@codemirror/view'

const watchedViews = new WeakSet<EditorView>()

/** The library reports typing with a delay. This reports it at once. */
export function watchTextChanges(view: EditorView, onTextChange: () => void) {
  if (watchedViews.has(view)) {
    return
  }
  watchedViews.add(view)
  const listener = EditorView.updateListener.of((update) => {
    if (update.docChanged) onTextChange()
  })
  view.dispatch({ effects: StateEffect.appendConfig.of(listener) })
}
