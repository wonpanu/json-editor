import type { Comparison } from './compareJson'

const ROOT_LABEL = 'whole document'

export function describeActiveDifference(
  { differences, counts }: Comparison,
  activeIndex: number | null,
): string {
  const totalCount = counts.added + counts.removed + counts.changed
  const isCut = totalCount > differences.length
  const activeDifference = activeIndex === null ? undefined : differences[activeIndex]

  if (activeIndex === null || activeDifference === undefined) {
    return isCut ? `Showing the first ${differences.length.toLocaleString('en')}` : ''
  }

  const { kind, left, right } = activeDifference
  const path = (left.isPresent ? left : right).path.join(' › ')
  const position = `${(activeIndex + 1).toLocaleString('en')} of ${differences.length.toLocaleString('en')}`
  return `${position}: ${path === '' ? ROOT_LABEL : path} ${kind}`
}
