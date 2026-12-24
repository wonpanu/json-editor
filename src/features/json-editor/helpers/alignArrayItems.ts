import { diffArrays } from 'diff'

export interface AlignedItem {
  leftIndex: number | null
  rightIndex: number | null
}

export type GetSimilarity = (leftIndex: number, rightIndex: number) => number

const MAX_EDIT_LENGTH = 2000
/** Above this many combinations, unmatched items are paired by position to stay fast. */
const MAX_SIMILARITY_CHECKS = 40_000
const MIN_SIMILARITY = 0.5

/** Matches equal items first, then the most similar ones, then pairs what is left by position. */
export function alignArrayItems(
  leftIds: number[],
  rightIds: number[],
  getSimilarity: GetSimilarity,
): AlignedItem[] {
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
    let leftStart = leftIndex
    let rightStart = rightIndex
    const leftEnd = leftIndex + removedCount
    const rightEnd = rightIndex + addedCount

    function pairUpTo(leftStop: number, rightStop: number) {
      pairByPosition(leftStart, leftStop - leftStart, rightStart, rightStop - rightStart).forEach(
        (alignedItem) => alignedItems.push(alignedItem),
      )
    }

    findSimilarPairs(leftStart, leftEnd, rightStart, rightEnd, getSimilarity).forEach((pair) => {
      pairUpTo(pair.leftIndex, pair.rightIndex)
      alignedItems.push(pair)
      leftStart = pair.leftIndex + 1
      rightStart = pair.rightIndex + 1
    })
    pairUpTo(leftEnd, rightEnd)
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

/** Longest-common-subsequence search that maximizes total similarity and keeps the items in order. */
function findSimilarPairs(
  leftStart: number,
  leftEnd: number,
  rightStart: number,
  rightEnd: number,
  getSimilarity: GetSimilarity,
): { leftIndex: number; rightIndex: number }[] {
  const leftCount = leftEnd - leftStart
  const rightCount = rightEnd - rightStart
  const isOnePair = leftCount === 1 && rightCount === 1
  if (isOnePair || leftCount * rightCount > MAX_SIMILARITY_CHECKS) {
    return []
  }

  const rowLength = rightCount + 1
  const bestTotals = new Float64Array((leftCount + 1) * rowLength)
  const pairScores = new Float64Array((leftCount + 1) * rowLength)
  const readTotal = (row: number, column: number) => bestTotals[row * rowLength + column] ?? 0
  const readScore = (row: number, column: number) => pairScores[row * rowLength + column] ?? 0

  for (let row = leftCount - 1; row >= 0; row -= 1) {
    for (let column = rightCount - 1; column >= 0; column -= 1) {
      const similarity = getSimilarity(leftStart + row, rightStart + column)
      const score = similarity >= MIN_SIMILARITY ? similarity : 0
      pairScores[row * rowLength + column] = score
      bestTotals[row * rowLength + column] = Math.max(
        readTotal(row + 1, column),
        readTotal(row, column + 1),
        readTotal(row + 1, column + 1) + score,
      )
    }
  }

  const pairs: { leftIndex: number; rightIndex: number }[] = []
  let row = 0
  let column = 0
  while (row < leftCount && column < rightCount) {
    const total = readTotal(row, column)
    const score = readScore(row, column)
    if (score > 0 && total === readTotal(row + 1, column + 1) + score) {
      pairs.push({ leftIndex: leftStart + row, rightIndex: rightStart + column })
      row += 1
      column += 1
      continue
    }
    if (total === readTotal(row + 1, column)) {
      row += 1
      continue
    }
    column += 1
  }
  return pairs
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
