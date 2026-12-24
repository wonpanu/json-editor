import type { FormatStyle, RewriteAction } from '../constants'
import type { Comparison } from '../helpers/compareJson'
import type { JsonError } from '../helpers/findJsonError'
import { WORKER_TASK, type WorkerRequest, type WorkerResponse, type WorkerTask } from './protocol'

interface PendingTask {
  resolve: (result: unknown) => void
  reject: (error: Error) => void
}

const pendingTasks = new Map<number, PendingTask>()
let worker: Worker | null = null
let nextId = 0

/** Runs JSON work off the main thread, so a big document does not block typing. */
export const jsonWorkerClient = {
  findError: (text: string) =>
    runInWorker({ type: WORKER_TASK.FIND_ERROR, text }) as Promise<JsonError | null>,
  rewrite: (text: string, action: RewriteAction, formatStyle: FormatStyle) =>
    runInWorker({ type: WORKER_TASK.REWRITE, text, action, formatStyle }) as Promise<string>,
  compare: (leftText: string, rightText: string) =>
    runInWorker({ type: WORKER_TASK.COMPARE, leftText, rightText }) as Promise<Comparison>,
}

function runInWorker(task: WorkerTask): Promise<unknown> {
  worker ??= startWorker()
  const request: WorkerRequest = { id: nextId, task }
  nextId += 1
  const { promise, resolve, reject } = Promise.withResolvers<unknown>()
  pendingTasks.set(request.id, { resolve, reject })
  worker.postMessage(request)
  return promise
}

function startWorker(): Worker {
  const newWorker = new Worker(new URL('./json.worker.ts', import.meta.url), { type: 'module' })
  newWorker.addEventListener('message', handleResponse)
  newWorker.addEventListener('error', handleCrash)
  return newWorker
}

function handleResponse({ data }: MessageEvent<WorkerResponse>) {
  const pendingTask = pendingTasks.get(data.id)
  pendingTasks.delete(data.id)
  if ('errorMessage' in data) {
    pendingTask?.reject(new Error(data.errorMessage))
    return
  }
  pendingTask?.resolve(data.result)
}

function handleCrash() {
  pendingTasks.forEach(({ reject }) => reject(new Error('The JSON worker stopped')))
  pendingTasks.clear()
  worker?.terminate()
  worker = null
}
