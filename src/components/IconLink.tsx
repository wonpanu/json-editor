import type { LucideIcon } from 'lucide-react'
import { HintTooltip } from '@/components/HintTooltip'
import { Button } from '@/components/ui/button'

interface IconLinkProps {
  icon: LucideIcon
  label: string
  href: string
}

/** Looks like `IconAction`, and opens another site in a new tab. */
export function IconLink({ icon: Icon, label, href }: IconLinkProps) {
  return (
    <HintTooltip hint={label}>
      <Button asChild variant="ghost" size="icon">
        <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label}>
          <Icon aria-hidden />
        </a>
      </Button>
    </HintTooltip>
  )
}
