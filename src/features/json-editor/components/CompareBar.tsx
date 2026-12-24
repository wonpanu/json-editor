import { ArrowDown, ArrowUp } from 'lucide-react'
import { IconAction } from '@/components/IconAction'
import { cn } from '@/utils/cn'
import { DIFFERENCE_KIND, type Comparison, type DifferenceKind } from '../helpers/compareJson'
import { describeActiveDifference } from '../helpers/describeActiveDifference'

interface CompareBarProps {
  canCompare: boolean
  comparison: Comparison | null
  activeIndex: number | null
  onJump: (step: 1 | -1) => void
}

const DIFFERENCE_KINDS = [
  { kind: DIFFERENCE_KIND.ADDED, label: 'added', dotClass: 'bg-(--diff-added)' },
  { kind: DIFFERENCE_KIND.REMOVED, label: 'removed', dotClass: 'bg-(--diff-removed)' },
  { kind: DIFFERENCE_KIND.CHANGED, label: 'changed', dotClass: 'bg-(--diff-changed)' },
] satisfies { kind: DifferenceKind; label: string; dotClass: string }[]

export function CompareBar({ canCompare, comparison, activeIndex, onJump }: CompareBarProps) {
  const hasDifferences = comparison !== null && comparison.differences.length > 0

  return (
    <section
      aria-label="Comparison"
      className="sticky top-0 z-10 flex min-h-11 shrink-0 flex-wrap items-center gap-x-4 gap-y-1 border-b bg-background px-4 py-1.5 text-sm"
    >
      <div role="status" className="flex min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-1">
        {!canCompare && (
          <p className="text-muted-foreground">Put valid JSON in both panels to compare them.</p>
        )}
        {canCompare && comparison === null && <p className="text-muted-foreground">Comparing…</p>}
        {comparison !== null && !hasDifferences && <p>No differences</p>}
        {hasDifferences && (
          <>
            {DIFFERENCE_KINDS.map(({ kind, label, dotClass }) => (
              <span key={kind} className="flex items-center gap-1.5 tabular-nums">
                <span className={cn('size-2 rounded-full', dotClass)} aria-hidden />
                {comparison.counts[kind].toLocaleString('en')} {label}
              </span>
            ))}
            <span className="min-w-0 truncate text-muted-foreground">
              {describeActiveDifference(comparison, activeIndex)}
            </span>
          </>
        )}
      </div>
      <div className="flex items-center gap-1">
        <IconAction
          icon={ArrowUp}
          label="Previous difference"
          hint="Previous difference (Shift+F7)"
          isDisabled={!hasDifferences}
          onClick={() => onJump(-1)}
        />
        <IconAction
          icon={ArrowDown}
          label="Next difference"
          hint="Next difference (F7)"
          isDisabled={!hasDifferences}
          onClick={() => onJump(1)}
        />
      </div>
    </section>
  )
}
