import {
  COMPACT_LINE_LIMIT,
  FORMAT_STYLE,
  INDENTATION,
  REWRITE_ACTION,
  type FormatStyle,
  type RewriteAction,
} from '../constants'
import { printJson } from './printJson'

export function rewriteJson(text: string, action: RewriteAction, formatStyle: FormatStyle): string {
  const oneLineLimit = formatStyle === FORMAT_STYLE.COMPACT ? COMPACT_LINE_LIMIT : 0

  switch (action) {
    case REWRITE_ACTION.FORMAT:
      return printJson(text, { indentation: INDENTATION, oneLineLimit, shouldSortKeys: false })
    case REWRITE_ACTION.MINIFY:
      return printJson(text, { indentation: '', shouldSortKeys: false })
    case REWRITE_ACTION.SORT_KEYS:
      return printJson(text, { indentation: INDENTATION, oneLineLimit, shouldSortKeys: true })
  }
}
