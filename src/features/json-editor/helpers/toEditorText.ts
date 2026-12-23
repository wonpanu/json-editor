const BYTE_ORDER_MARK = /^\uFEFF/

/** The text view counts every line break as one character, so offsets only match after this. */
export function toEditorText(fileText: string): string {
  return fileText.replace(BYTE_ORDER_MARK, '').replace(/\r\n?/g, '\n')
}
