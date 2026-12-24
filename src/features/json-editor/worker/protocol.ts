import type { FormatStyle, RewriteAction } from '../constants'

export const WORKER_TASK = {
  FIND_ERROR: 'find_error',
  REWRITE: 'rewrite',
  COMPARE: 'compare',
} as const

export type WorkerTask =
  | { type: typeof WORKER_TASK.FIND_ERROR; text: string }
  | {
      type: typeof WORKER_TASK.REWRITE
      text: string
      action: RewriteAction
      formatStyle: FormatStyle
    }
  | { type: typeof WORKER_TASK.COMPARE; leftText: string; rightText: string }

export interface WorkerRequest {
  id: number
  task: WorkerTask
}

export type WorkerResponse = { id: number; result: unknown } | { id: number; errorMessage: string }
