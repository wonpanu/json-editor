import type { JsonError } from './findJsonError'

export const PANEL_STATUS = {
  CHECKING: 'checking',
  EMPTY: 'empty',
  VALID: 'valid',
  INVALID: 'invalid',
} as const

export type PanelStatus =
  | { kind: typeof PANEL_STATUS.CHECKING }
  | { kind: typeof PANEL_STATUS.EMPTY }
  | { kind: typeof PANEL_STATUS.VALID }
  | { kind: typeof PANEL_STATUS.INVALID; error: JsonError }

export function toPanelStatus(text: string, error: JsonError | null): PanelStatus {
  if (text.trim() === '') {
    return { kind: PANEL_STATUS.EMPTY }
  }
  if (error !== null) {
    return { kind: PANEL_STATUS.INVALID, error }
  }
  return { kind: PANEL_STATUS.VALID }
}
