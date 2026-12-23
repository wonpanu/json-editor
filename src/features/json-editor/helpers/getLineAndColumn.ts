export interface LineAndColumn {
  line: number
  column: number
}

/** Both values start at 1, the way editors show them. */
export function getLineAndColumn(text: string, offset: number): LineAndColumn {
  const textBefore = text.slice(0, offset)
  const lineStart = textBefore.lastIndexOf('\n') + 1
  return { line: textBefore.split('\n').length, column: offset - lineStart + 1 }
}
