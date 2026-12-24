import type { Page } from '@playwright/test'

type HeldTask = 'find_error' | 'rewrite'

interface WorkerGate {
  heldTask: HeldTask | null
  heldMessages: (() => void)[]
  rewriteCount: number
}

declare global {
  interface Window {
    workerGate: WorkerGate
  }
}

/** Lets a test keep a check or a rewrite running for as long as it needs. Call it before the page opens. */
export async function installWorkerGate(page: Page) {
  await page.addInitScript(() => {
    const gate: WorkerGate = { heldTask: null, heldMessages: [], rewriteCount: 0 }
    window.workerGate = gate
    const postMessage = Worker.prototype.postMessage
    Worker.prototype.postMessage = function (this: Worker, message: { task: { type: string } }) {
      if (message.task.type === 'rewrite') gate.rewriteCount += 1
      if (message.task.type === gate.heldTask) {
        gate.heldMessages.push(() => postMessage.call(this, message))
        return
      }
      postMessage.call(this, message)
    }
  })
}

export async function holdWorker(page: Page, task: HeldTask) {
  await page.evaluate((heldTask) => {
    window.workerGate.heldTask = heldTask
  }, task)
}

export async function releaseWorker(page: Page) {
  await page.evaluate(() => {
    window.workerGate.heldTask = null
    window.workerGate.heldMessages.splice(0).forEach((send) => send())
  })
}

export async function countRewrites(page: Page): Promise<number> {
  return page.evaluate(() => window.workerGate.rewriteCount)
}
