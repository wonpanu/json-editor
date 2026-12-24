import type { PanelId } from '../constants'

/** Browsers allow about 5 million characters per site, shared by both panels. */
export const MAX_SAVED_LENGTH = 2_000_000

type TextStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

export function readSavedText(storage: TextStorage, panelId: PanelId): string {
  try {
    return storage.getItem(toStorageKey(panelId)) ?? ''
  } catch {
    return ''
  }
}

/** Returns false when the text is not kept. An older copy is then removed, so a reload never shows stale content. */
export function saveText(storage: TextStorage, panelId: PanelId, text: string): boolean {
  try {
    if (text === '' || text.length > MAX_SAVED_LENGTH) {
      storage.removeItem(toStorageKey(panelId))
      return text === ''
    }
    storage.setItem(toStorageKey(panelId), text)
    return true
  } catch {
    clearSavedText(storage, panelId)
    return false
  }
}

function clearSavedText(storage: TextStorage, panelId: PanelId) {
  try {
    storage.removeItem(toStorageKey(panelId))
  } catch {
    // Storage is blocked in this browser, so there is no copy to remove.
  }
}

function toStorageKey(panelId: PanelId): string {
  return `json-editor:${panelId}`
}
