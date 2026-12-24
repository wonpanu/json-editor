import { compareJson } from '../helpers/compareJson'
import { findJsonError } from '../helpers/findJsonError'
import { rewriteJson } from '../helpers/rewriteJson'
import { WORKER_TASK, type WorkerRequest, type WorkerResponse, type WorkerTask } from './protocol'

declare const self: DedicatedWorkerGlobalScope

self.addEventListener('message', ({ data }: MessageEvent<WorkerRequest>) => {
  self.postMessage(respond(data))
})

function respond({ id, task }: WorkerRequest): WorkerResponse {
  try {
    return { id, result: runTask(task) }
  } catch (error) {
    return { id, errorMessage: error instanceof Error ? error.message : String(error) }
  }
}

function runTask(task: WorkerTask) {
  switch (task.type) {
    case WORKER_TASK.FIND_ERROR:
      return findJsonError(task.text)
    case WORKER_TASK.REWRITE:
      return rewriteJson(task.text, task.action, task.formatStyle)
    case WORKER_TASK.COMPARE:
      return compareJson(task.leftText, task.rightText)
  }
}
