import { parse } from 'lossless-json'
import { getLineAndColumn } from './getLineAndColumn'

export interface JsonError {
  message: string
  offset: number
  line: number
  column: number
}

const POSITION_SUFFIX = / at position (\d+)$/

export function findJsonError(text: string): JsonError | null {
  try {
    parse(text)
    return null
  } catch (error) {
    if (error instanceof RangeError) {
      return { message: 'The JSON is nested too deeply to read', offset: 0, line: 1, column: 1 }
    }
    return toJsonError(text, error instanceof Error ? error.message : String(error))
  }
}

function toJsonError(text: string, parserMessage: string): JsonError {
  const offset = Number(POSITION_SUFFIX.exec(parserMessage)?.[1] ?? 0)
  return {
    message: parserMessage.replace(POSITION_SUFFIX, ''),
    offset,
    ...getLineAndColumn(text, offset),
  }
}
