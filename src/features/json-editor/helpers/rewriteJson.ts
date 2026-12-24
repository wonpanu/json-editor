import { COMPACT_LINE_LIMIT, INDENTATION, JSON_LAYOUT, type JsonLayout } from '../constants'
import { printJson, type PrintJsonOptions } from './printJson'

export interface RewriteOptions {
  layout: JsonLayout
  shouldSortKeys: boolean
}

const LAYOUT_SPACING: Record<JsonLayout, Omit<PrintJsonOptions, 'shouldSortKeys'>> = {
  [JSON_LAYOUT.EXPANDED]: { indentation: INDENTATION },
  [JSON_LAYOUT.COMPACT]: { indentation: INDENTATION, oneLineLimit: COMPACT_LINE_LIMIT },
  [JSON_LAYOUT.MINIFIED]: { indentation: '' },
}

export function rewriteJson(text: string, { layout, shouldSortKeys }: RewriteOptions): string {
  return printJson(text, { ...LAYOUT_SPACING[layout], shouldSortKeys })
}
