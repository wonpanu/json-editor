import { describe, expect, it } from 'vitest'
import { compareJson } from './compareJson'
import { describeActiveDifference } from './describeActiveDifference'

describe('describeActiveDifference', () => {
  it('should give the position, path and kind', () => {
    // Arrange
    const comparison = compareJson('{"a":[1,{"b":2}]}', '{"a":[1,{"b":3}]}')

    // Act
    const description = describeActiveDifference(comparison, 0)

    // Assert
    expect(description).toBe('1 of 1: a › 1 › b changed')
  })

  it('should name the whole document when the root differs', () => {
    // Act
    const description = describeActiveDifference(compareJson('1', '2'), 0)

    // Assert
    expect(description).toBe('1 of 1: whole document changed')
  })

  it('should say when the list is cut', () => {
    // Arrange
    const comparison = { ...compareJson('1', '2'), counts: { added: 0, removed: 0, changed: 50 } }

    // Act
    const description = describeActiveDifference(comparison, null)

    // Assert
    expect(description).toBe('Showing the first 1')
  })
})
