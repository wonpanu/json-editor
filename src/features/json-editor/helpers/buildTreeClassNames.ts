import type { PanelId } from '../constants'
import type { Difference, DifferenceKind } from './compareJson'

type GetClassName = (path: string[]) => string | undefined

/** Marks each difference, and every parent of one, so a collapsed branch still shows that it holds a change. */
export function buildTreeClassNames(
  side: PanelId,
  differences: Difference[],
  activeDifference: Difference | null,
): GetClassName {
  const kindsByPath = new Map<string, DifferenceKind>()
  const parentPaths = new Set<string>()

  differences.forEach((difference) => {
    const { path, isPresent } = difference[side]
    const parentDepth = isPresent ? path.length - 1 : path.length
    for (let depth = parentDepth; depth >= 0; depth -= 1) {
      const parentKey = toPathKey(path.slice(0, depth))
      if (parentPaths.has(parentKey)) break
      parentPaths.add(parentKey)
    }
    if (isPresent) kindsByPath.set(toPathKey(path), difference.kind)
  })

  const activeLocation = activeDifference?.[side]
  const activeKey = activeLocation?.isPresent === true ? toPathKey(activeLocation.path) : null

  return (path) => {
    const pathKey = toPathKey(path)
    const kind = kindsByPath.get(pathKey)
    if (kind !== undefined) {
      return `diff-node diff-${kind}${pathKey === activeKey ? ' diff-active' : ''}`
    }
    return parentPaths.has(pathKey) ? 'diff-parent' : undefined
  }
}

function toPathKey(path: string[]): string {
  return JSON.stringify(path)
}
