import type { LucideIcon } from 'lucide-react'
import { HintTooltip } from '@/components/HintTooltip'
import { Button } from '@/components/ui/button'
import { cn } from '@/utils/cn'

interface IconActionProps {
  icon: LucideIcon
  iconClassName?: string
  label: string
  /** Shown next to the icon from the medium panel width up. */
  text?: string
  hint?: string
  isDisabled?: boolean
  onClick: () => void
}

export function IconAction({
  icon: Icon,
  iconClassName,
  label,
  text,
  hint,
  isDisabled = false,
  onClick,
}: IconActionProps) {
  return (
    <HintTooltip hint={hint ?? label}>
      <Button
        variant="ghost"
        size={text === undefined ? 'icon' : 'sm'}
        aria-label={label}
        disabled={isDisabled}
        onClick={onClick}
      >
        <Icon className={cn(iconClassName)} aria-hidden />
        {text !== undefined && <span className="hidden @md:inline">{text}</span>}
      </Button>
    </HintTooltip>
  )
}
