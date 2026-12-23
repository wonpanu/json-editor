import type { JSONPath } from 'immutable-json-patch'
import { alignArrayItems } from './alignArrayItems'
import { createFingerprinter } from './createFingerprinter'
import { getProperties, parseJsonTree, type JsonNode } from './parseJsonTree'

export const DIFFERENCE_KIND = { ADDED: 'added', REMOVED: 'removed', CHANGED: 'changed' } as const
export type DifferenceKind = (typeof DIFFERENCE_KIND)[keyof typeof DIFFERENCE_KIND]

export interface DifferenceLocation {
  /** For the side that lacks the value, this is the parent that would hold it. */
  path: JSONPath
  from: number
  to: number
  isPresent: boolean
}

export interface Difference {
  kind: DifferenceKind
  left: DifferenceLocation
  right: DifferenceLocation
}

export interface Comparison {
  /** At most `MAX_LISTED_DIFFERENCES` entries. `counts` covers every difference. */
  differences: Difference[]
  counts: Record<DifferenceKind, number>
}

export const MAX_LISTED_DIFFERENCES = 10_000

interface Position {
  node: JsonNode
  path: JSONPath
}

export function compareJson(leftText: string, rightText: string): Comparison {
  const getFingerprint = createFingerprinter()
  const getLeftId = (node: JsonNode) => getFingerprint(leftText, node)
  const getRightId = (node: JsonNode) => getFingerprint(rightText, node)
  const differences: Difference[] = []
  const counts = { added: 0, removed: 0, changed: 0 }

  function report(kind: DifferenceKind, left: DifferenceLocation, right: DifferenceLocation) {
    counts[kind] += 1
    if (differences.length < MAX_LISTED_DIFFERENCES) {
      differences.push({ kind, left, right })
    }
  }

  function comparePair(left: Position, right: Position) {
    if (getLeftId(left.node) === getRightId(right.node)) {
      return
    }
    if (left.node.type === 'object' && right.node.type === 'object') {
      compareObjects(left, right)
      return
    }
    if (left.node.type === 'array' && right.node.type === 'array') {
      compareArrays(left, right)
      return
    }
    report(DIFFERENCE_KIND.CHANGED, toPresent(left), toPresent(right))
  }

  function compareChildren(
    left: Position,
    right: Position,
    leftChild: Position | null,
    rightChild: Position | null,
  ) {
    if (leftChild !== null && rightChild !== null) {
      comparePair(leftChild, rightChild)
      return
    }
    if (leftChild !== null) {
      report(DIFFERENCE_KIND.REMOVED, toPresent(leftChild), toMissing(right))
    }
    if (rightChild !== null) {
      report(DIFFERENCE_KIND.ADDED, toMissing(left), toPresent(rightChild))
    }
  }

  function compareObjects(left: Position, right: Position) {
    const leftChildren = getChildrenByKey(left)
    const rightChildren = getChildrenByKey(right)
    leftChildren.forEach((leftChild, key) => {
      compareChildren(left, right, leftChild, rightChildren.get(key) ?? null)
    })
    rightChildren.forEach((rightChild, key) => {
      if (!leftChildren.has(key)) compareChildren(left, right, null, rightChild)
    })
  }

  function compareArrays(left: Position, right: Position) {
    const leftItems = left.node.children ?? []
    const rightItems = right.node.children ?? []
    const leftParts = leftItems.map((item) => getObjectParts(item, getLeftId))
    const rightParts = rightItems.map((item) => getObjectParts(item, getRightId))
    const alignedItems = alignArrayItems(
      leftItems.map(getLeftId),
      rightItems.map(getRightId),
      (leftIndex, rightIndex) => getOverlap(leftParts[leftIndex], rightParts[rightIndex]),
    )
    alignedItems.forEach(({ leftIndex, rightIndex }) => {
      compareChildren(left, right, getItem(left, leftIndex), getItem(right, rightIndex))
    })
  }

  comparePair(
    { node: parseJsonTree(leftText), path: [] },
    { node: parseJsonTree(rightText), path: [] },
  )
  return { differences, counts }
}

function getObjectParts(node: JsonNode, getId: (node: JsonNode) => number): Set<string> {
  if (node.type !== 'object') {
    return new Set()
  }
  return new Set(getProperties(node).map(({ key, valueNode }) => `${getId(valueNode)}:${key}`))
}

/** The share of properties that two objects have in common, from 0 to 1. */
function getOverlap(left: Set<string> | undefined, right: Set<string> | undefined): number {
  if (left === undefined || right === undefined || left.size === 0 || right.size === 0) {
    return 0
  }
  return left.intersection(right).size / Math.max(left.size, right.size)
}

function getChildrenByKey({ node, path }: Position): Map<string, Position> {
  return new Map(
    getProperties(node).map(({ key, valueNode }) => [
      key,
      { node: valueNode, path: [...path, key] },
    ]),
  )
}

function getItem({ node, path }: Position, itemIndex: number | null): Position | null {
  const item = itemIndex === null ? undefined : node.children?.[itemIndex]
  return item === undefined ? null : { node: item, path: [...path, String(itemIndex)] }
}

function toPresent({ node, path }: Position): DifferenceLocation {
  // A property is highlighted with its key, an array item on its own.
  const start = node.parent?.type === 'property' ? node.parent.offset : node.offset
  return { path, from: start, to: node.offset + node.length, isPresent: true }
}

function toMissing(parent: Position): DifferenceLocation {
  return { ...toPresent(parent), isPresent: false }
}
