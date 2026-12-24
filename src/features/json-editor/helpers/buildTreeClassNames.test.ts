import { describe, expect, it } from 'vitest'
import { buildTreeClassNames } from './buildTreeClassNames'
import { compareJson } from './compareJson'

describe('buildTreeClassNames', () => {
  const { differences } = compareJson('{"a":{"b":1},"same":2}', '{"a":{"b":9,"c":3},"same":2}')

  it('should mark differences and their parents on the side that has them', () => {
    // Act
    const getClassName = buildTreeClassNames('right', differences, null)

    // Assert
    expect(getClassName(['a', 'b'])).toBe('diff-node diff-changed')
    expect(getClassName(['a', 'c'])).toBe('diff-node diff-added')
    expect(getClassName(['a'])).toBe('diff-parent')
    expect(getClassName([])).toBe('diff-parent')
    expect(getClassName(['same'])).toBeUndefined()
  })

  it('should mark only the parent on the side that lacks the value', () => {
    // Act
    const getClassName = buildTreeClassNames('left', differences, null)

    // Assert
    expect(getClassName(['a', 'c'])).toBeUndefined()
    expect(getClassName(['a'])).toBe('diff-parent')
  })

  it('should mark the active difference', () => {
    // Arrange
    const activeDifference = differences.find(({ kind }) => kind === 'changed') ?? null

    // Act
    const getClassName = buildTreeClassNames('right', differences, activeDifference)

    // Assert
    expect(getClassName(['a', 'b'])).toBe('diff-node diff-changed diff-active')
    expect(getClassName(['a', 'c'])).toBe('diff-node diff-added')
  })
})
