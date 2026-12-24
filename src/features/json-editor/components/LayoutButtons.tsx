import { HintTooltip } from '@/components/HintTooltip'
import { SEGMENT_ITEM, SEGMENT_TRACK } from '@/components/segmentStyles'
import { cn } from '@/utils/cn'
import { JSON_LAYOUT, type JsonLayout } from '../constants'

interface LayoutButtonsProps {
  appliedLayout: JsonLayout | null
  isDisabled: boolean
  onLayout: (layout: JsonLayout) => void
}

const LAYOUT_OPTIONS = [
  { value: JSON_LAYOUT.EXPANDED, label: 'Expanded', hint: 'Every item on its own line' },
  {
    value: JSON_LAYOUT.COMPACT,
    label: 'Compact',
    hint: 'Short objects and arrays on one line',
  },
  { value: JSON_LAYOUT.MINIFIED, label: 'Minify', hint: 'Everything on one line' },
]

export function LayoutButtons({ appliedLayout, isDisabled, onLayout }: LayoutButtonsProps) {
  return (
    <div
      role="group"
      aria-label="Layout"
      className={cn(SEGMENT_TRACK, 'flex-1 @min-[38rem]:flex-none')}
    >
      {LAYOUT_OPTIONS.map(({ value, label, hint }) => (
        <HintTooltip key={value} hint={hint}>
          <button
            type="button"
            aria-pressed={value === appliedLayout}
            disabled={isDisabled}
            className={cn(
              SEGMENT_ITEM,
              'h-10 flex-1 text-foreground enabled:hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40 aria-pressed:hover:bg-card @md:h-8 @min-[38rem]:h-7 @min-[38rem]:flex-none',
            )}
            onClick={() => onLayout(value)}
          >
            {label}
          </button>
        </HintTooltip>
      ))}
    </div>
  )
}
