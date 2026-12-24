import { describe, expect, it } from 'vitest'
import { normalizeNumber } from './normalizeNumber'

describe('normalizeNumber', () => {
  it.each(['1', '1.0', '10e-1', '0.1e1', '1E0'])('should treat %s as one', (source) => {
    // Act
    const normalized = normalizeNumber(source)

    // Assert
    expect(normalized).toBe('1e0')
  })

  it.each(['0', '-0', '0.00', '0e5'])('should treat %s as zero', (source) => {
    // Act
    const normalized = normalizeNumber(source)

    // Assert
    expect(normalized).toBe('0')
  })

  it('should tell apart large numbers that JavaScript would round together', () => {
    // Act
    const first = normalizeNumber('12345678901234567891')
    const second = normalizeNumber('12345678901234567892')

    // Assert
    expect(first).toBe('12345678901234567891e0')
    expect(second).toBe('12345678901234567892e0')
  })
})
