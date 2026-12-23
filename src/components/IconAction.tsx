import type { LucideIcon } from 'lucide-react'
import { Tooltip } from 'radix-ui'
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
    <Tooltip.Root>
      <Tooltip.Trigger asChild>
        <Button
          variant="ghost"
          size={text === undefined ? 'icon' : 'sm'}
          aria-label={label}
          disabled={isDisabled}
          onClick={onClick}
        >
          <Icon className={cn(iconClassName)} aria-hidden />
          {text !== undefined && <span className="hidden @lg:inline">{text}</span>}
        </Button>
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content
          sideOffset={6}
          className="z-50 rounded-md bg-primary px-2.5 py-1.5 text-xs text-primary-foreground"
        >
          {hint ?? label}
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  )
}
