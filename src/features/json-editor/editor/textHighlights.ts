import { StateEffect, StateField, type Range } from '@codemirror/state'
import {
  Decoration,
  EditorView,
  ViewPlugin,
  type DecorationSet,
  type ViewUpdate,
} from '@codemirror/view'
import type { DifferenceKind } from '../helpers/compareJson'

export interface TextHighlight {
  from: number
  to: number
  kind: DifferenceKind
  isActive: boolean
}

/** A longer line is minified JSON, where tinting the whole line would say nothing. */
const MAX_TINTED_LINE_LENGTH = 1000

const setHighlights = StateEffect.define<DecorationSet>()

const highlightField = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update: (highlights, transaction) =>
    transaction.effects.reduce(
      (current, effect) => (effect.is(setHighlights) ? effect.value : current),
      highlights.map(transaction.changes),
    ),
  provide: (field) => EditorView.decorations.from(field),
})

const lineTints = ViewPlugin.define(
  (view) => ({
    decorations: buildLineTints(view),
    update(update: ViewUpdate) {
      this.decorations = buildLineTints(update.view)
    },
  }),
  { decorations: (plugin) => plugin.decorations },
)

export function showTextHighlights(view: EditorView, highlights: TextHighlight[]) {
  const documentLength = view.state.doc.length
  const marks = highlights
    .filter(({ from, to }) => from < to && to <= documentLength)
    .map(({ from, to, kind, isActive }) =>
      Decoration.mark({
        class: `diff-text diff-${kind}${isActive ? ' diff-active' : ''}`,
        kind,
      }).range(from, to),
    )
  const effects: StateEffect<unknown>[] = [setHighlights.of(Decoration.set(marks, true))]
  if (view.state.field(highlightField, false) === undefined) {
    effects.unshift(StateEffect.appendConfig.of([highlightField, lineTints]))
  }
  view.dispatch({ effects })
}

export function scrollToOffset(view: EditorView, offset: number) {
  const position = Math.min(offset, view.state.doc.length)
  view.dispatch({ effects: EditorView.scrollIntoView(position, { y: 'center' }) })
}

function buildLineTints({ state, visibleRanges }: EditorView): DecorationSet {
  const highlights = state.field(highlightField, false)
  if (highlights === undefined) {
    return Decoration.none
  }

  const kindsByLineStart = new Map<number, DifferenceKind>()
  visibleRanges.forEach((visibleRange) => {
    highlights.between(visibleRange.from, visibleRange.to, (from, to, mark) => {
      let position = Math.max(from, visibleRange.from)
      const end = Math.min(to, visibleRange.to)
      while (position <= end) {
        const line = state.doc.lineAt(position)
        if (line.length <= MAX_TINTED_LINE_LENGTH) kindsByLineStart.set(line.from, mark.spec.kind)
        position = line.to + 1
      }
    })
  })

  const tints: Range<Decoration>[] = []
  kindsByLineStart.forEach((kind, lineStart) => {
    tints.push(Decoration.line({ class: `diff-line diff-line-${kind}` }).range(lineStart))
  })
  return Decoration.set(tints, true)
}
