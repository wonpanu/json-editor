import { describe, expect, it } from 'vitest'
import { readFormatStyle, saveFormatStyle } from './savedFormatStyle'

function createStorage(entries: Record<string, string> = {}) {
  const values = new Map(Object.entries(entries))
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
  }
}

describe('readFormatStyle', () => {
  it('should start with expanded', () => {
    // Arrange
    const storage = createStorage()

    // Act
    const formatStyle = readFormatStyle(storage)

    // Assert
    expect(formatStyle).toBe('expanded')
  })

  it('should return the saved choice', () => {
    // Arrange
    const storage = createStorage()
    saveFormatStyle(storage, 'compact')

    // Act
    const formatStyle = readFormatStyle(storage)

    // Assert
    expect(formatStyle).toBe('compact')
  })

  it('should ignore a saved value it does not know', () => {
    // Arrange
    const storage = createStorage({ 'json-editor:format-style': 'wide' })

    // Act
    const formatStyle = readFormatStyle(storage)

    // Assert
    expect(formatStyle).toBe('expanded')
  })
})
