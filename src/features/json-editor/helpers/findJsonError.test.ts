import { describe, expect, it } from 'vitest'
import { findJsonError } from './findJsonError'

describe('findJsonError', () => {
  it('should return null for valid JSON', () => {
    // Arrange
    const text = '{"city": "Oslo", "ids": [1, 2]}'

    // Act
    const error = findJsonError(text)

    // Assert
    expect(error).toBeNull()
  })

  it('should give the line and column of a missing comma', () => {
    // Arrange
    const text = '{\n  "city": "Oslo"\n  "year": 2024\n}'

    // Act
    const error = findJsonError(text)

    // Assert
    expect(error).toMatchObject({ line: 3, column: 3, offset: 21 })
    expect(error?.message).toContain('Comma')
    expect(error?.message).not.toContain('position')
  })

  it('should point at the end when the text stops early', () => {
    // Arrange
    const text = '[1,\n2'

    // Act
    const error = findJsonError(text)

    // Assert
    expect(error).toMatchObject({ line: 2, column: 2 })
  })

  it('should reject a duplicate key, because one of its values would be lost', () => {
    // Arrange
    const text = '{"a": 1, "a": 2}'

    // Act
    const error = findJsonError(text)

    // Assert
    expect(error?.message).toContain("Duplicate key 'a'")
  })

  it('should report nesting that is too deep instead of throwing', () => {
    // Arrange
    const text = '['.repeat(100_000) + ']'.repeat(100_000)

    // Act
    const error = findJsonError(text)

    // Assert
    expect(error?.message).toBe('The JSON is nested too deeply to read')
  })
})
