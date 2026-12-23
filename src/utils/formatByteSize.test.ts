import { describe, expect, it } from 'vitest'
import { formatByteSize } from './formatByteSize'

describe('formatByteSize', () => {
  it('should pick the unit from the size', () => {
    // Act
    const labels = [999, 1500, 5_000_000].map(formatByteSize)

    // Assert
    expect(labels).toEqual(['999 B', '1.5 KB', '5.0 MB'])
  })
})
