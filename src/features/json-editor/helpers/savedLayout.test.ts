import { describe, expect, it } from 'vitest'
import { readSpacedLayout, saveSpacedLayout } from './savedLayout'

function createStorage(entries: Record<string, string> = {}) {
  const values = new Map(Object.entries(entries))
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
  }
}

describe('readSpacedLayout', () => {
  it('should start with expanded', () => {
    // Arrange
    const storage = createStorage()

    // Act
    const layout = readSpacedLayout(storage)

    // Assert
    expect(layout).toBe('expanded')
  })

  it('should return the saved choice', () => {
    // Arrange
    const storage = createStorage()
    saveSpacedLayout(storage, 'compact')

    // Act
    const layout = readSpacedLayout(storage)

    // Assert
    expect(layout).toBe('compact')
  })

  it('should ignore a saved value it does not know', () => {
    // Arrange
    const storage = createStorage({ 'json-editor:format-style': 'wide' })

    // Act
    const layout = readSpacedLayout(storage)

    // Assert
    expect(layout).toBe('expanded')
  })
})
