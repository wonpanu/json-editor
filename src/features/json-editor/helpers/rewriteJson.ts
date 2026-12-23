import { INDENTATION, REWRITE_ACTION, type RewriteAction } from '../constants'
import { printJson } from './printJson'

export function rewriteJson(text: string, action: RewriteAction): string {
  switch (action) {
    case REWRITE_ACTION.FORMAT:
      return printJson(text, { indentation: INDENTATION, shouldSortKeys: false })
    case REWRITE_ACTION.MINIFY:
      return printJson(text, { indentation: '', shouldSortKeys: false })
    case REWRITE_ACTION.SORT_KEYS:
      return printJson(text, { indentation: INDENTATION, shouldSortKeys: true })
  }
}
