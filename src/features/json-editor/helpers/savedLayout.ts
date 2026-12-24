import { JSON_LAYOUT, type SpacedLayout } from '../constants'

const STORAGE_KEY = 'json-editor:format-style'

export function readSpacedLayout(storage: Pick<Storage, 'getItem'>): SpacedLayout {
  try {
    const isCompact = storage.getItem(STORAGE_KEY) === JSON_LAYOUT.COMPACT
    return isCompact ? JSON_LAYOUT.COMPACT : JSON_LAYOUT.EXPANDED
  } catch {
    return JSON_LAYOUT.EXPANDED
  }
}

export function saveSpacedLayout(storage: Pick<Storage, 'setItem'>, layout: SpacedLayout) {
  try {
    storage.setItem(STORAGE_KEY, layout)
  } catch {
    // Storage is full or blocked, so Sort keys falls back to the last saved layout.
  }
}
