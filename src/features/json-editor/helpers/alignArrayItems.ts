import { diffArrays } from 'diff'

export interface AlignedItem {
  leftIndex: number | null
  rightIndex: number | null
}

const MAX_EDIT_LENGTH = 2000

/** Matches equal items first, then pairs what is left between two matches so an edited item reads as one change. */
export function alignArrayItems(leftIds: number[], rightIds: number[]): AlignedItem[] {
  const chunks = diffArrays(leftIds, rightIds, { maxEditLength: MAX_EDIT_LENGTH })
  if (chunks === undefined) {
    return pairByPosition(0, leftIds.length, 0, rightIds.length)
  }

  const alignedItems: AlignedItem[] = []
  let leftIndex = 0
  let rightIndex = 0
  let removedCount = 0
  let addedCount = 0

  function flushUnmatchedItems() {
    pairByPosition(leftIndex, removedCount, rightIndex, addedCount).forEach((alignedItem) => {
      alignedItems.push(alignedItem)
    })
    leftIndex += removedCount
    rightIndex += addedCount
    removedCount = 0
    addedCount = 0
  }

  for (const chunk of chunks) {
    if (chunk.removed) {
      removedCount += chunk.count
      continue
    }
    if (chunk.added) {
      addedCount += chunk.count
      continue
    }
    flushUnmatchedItems()
    leftIndex += chunk.count
    rightIndex += chunk.count
  }
  flushUnmatchedItems()
  return alignedItems
}

function pairByPosition(
  leftStart: number,
  leftCount: number,
  rightStart: number,
  rightCount: number,
): AlignedItem[] {
  return Array.from({ length: Math.max(leftCount, rightCount) }, (_, position) => ({
    leftIndex: position < leftCount ? leftStart + position : null,
    rightIndex: position < rightCount ? rightStart + position : null,
  }))
}
