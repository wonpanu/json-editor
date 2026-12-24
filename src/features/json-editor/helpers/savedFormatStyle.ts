import { FORMAT_STYLE, type FormatStyle } from '../constants'

const STORAGE_KEY = 'json-editor:format-style'

export function toFormatStyle(value: string | null): FormatStyle {
  return Object.values(FORMAT_STYLE).find((style) => style === value) ?? FORMAT_STYLE.EXPANDED
}

export function readFormatStyle(storage: Pick<Storage, 'getItem'>): FormatStyle {
  try {
    return toFormatStyle(storage.getItem(STORAGE_KEY))
  } catch {
    return FORMAT_STYLE.EXPANDED
  }
}

export function saveFormatStyle(storage: Pick<Storage, 'setItem'>, formatStyle: FormatStyle) {
  try {
    storage.setItem(STORAGE_KEY, formatStyle)
  } catch {
    // Storage is full or blocked, so the choice lasts until the page closes.
  }
}
