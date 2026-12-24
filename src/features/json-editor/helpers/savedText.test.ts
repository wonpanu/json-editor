import { describe, expect, it } from 'vitest'
import { MAX_SAVED_LENGTH, readSavedText, saveText } from './savedText'

function createStorage(entries: Record<string, string> = {}) {
  const values = new Map(Object.entries(entries))
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
    removeItem: (key: string) => void values.delete(key),
  }
}

describe('saveText', () => {
  it('should keep each panel apart', () => {
    // Arrange
    const storage = createStorage()

    // Act
    saveText(storage, 'left', '[1]')
    saveText(storage, 'right', '[2]')

    // Assert
    expect(readSavedText(storage, 'left')).toBe('[1]')
    expect(readSavedText(storage, 'right')).toBe('[2]')
  })

  it('should drop the older copy when the new text is too big', () => {
    // Arrange
    const storage = createStorage({ 'json-editor:left': '[1]' })

    // Act
    const isSaved = saveText(storage, 'left', 'x'.repeat(MAX_SAVED_LENGTH + 1))

    // Assert
    expect(isSaved).toBe(false)
    expect(readSavedText(storage, 'left')).toBe('')
  })

  it('should remove the copy when the text is cleared', () => {
    // Arrange
    const storage = createStorage({ 'json-editor:left': '[1]' })

    // Act
    const isSaved = saveText(storage, 'left', '')

    // Assert
    expect(isSaved).toBe(true)
    expect(storage.getItem('json-editor:left')).toBeNull()
  })

  it('should drop the older copy when the browser has no room left', () => {
    // Arrange
    const storage = createStorage({ 'json-editor:left': '[1]' })
    storage.setItem = () => {
      throw new Error('QuotaExceededError')
    }

    // Act
    const isSaved = saveText(storage, 'left', '[2]')

    // Assert
    expect(isSaved).toBe(false)
    expect(readSavedText(storage, 'left')).toBe('')
  })
})
