import { describe, expect, it } from 'vitest'
import { toEditorText } from './toEditorText'

describe('toEditorText', () => {
  it('should remove the byte order mark and use one kind of line break', () => {
    // Arrange
    const fileText = '\uFEFF{\r\n"a": 1\r}\n'

    // Act
    const editorText = toEditorText(fileText)

    // Assert
    expect(editorText).toBe('{\n"a": 1\n}\n')
  })
})
