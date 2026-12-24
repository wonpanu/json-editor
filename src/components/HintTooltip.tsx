import type { ReactNode } from 'react'
import { Tooltip } from 'radix-ui'

interface HintTooltipProps {
  hint: string
  /** One element that can hold the tooltip's event handlers, such as a button. */
  children: ReactNode
}

export function HintTooltip({ hint, children }: HintTooltipProps) {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content
          sideOffset={6}
          className="z-50 rounded-md bg-primary px-2.5 py-1.5 text-xs text-primary-foreground"
        >
          {hint}
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  )
}
