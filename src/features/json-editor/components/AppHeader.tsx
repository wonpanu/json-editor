import { Braces, Coffee, GitCompareArrows, Trash2 } from 'lucide-react'
import { IconAction } from '@/components/IconAction'
import { IconLink } from '@/components/IconLink'
import { ThemeToggle } from '@/components/ThemeToggle'
import { Button } from '@/components/ui/button'
import { BUY_ME_A_COFFEE_URL } from '../constants'

interface AppHeaderProps {
  isComparing: boolean
  onToggleCompare: () => void
  onClearAll: () => void
}

export function AppHeader({ isComparing, onToggleCompare, onClearAll }: AppHeaderProps) {
  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b bg-background px-4">
      <Braces className="size-5 shrink-0 max-[24rem]:hidden" aria-hidden />
      <h1 className="text-base font-semibold tracking-tight whitespace-nowrap">JSON editor</h1>
      <p className="ml-2 hidden text-sm text-muted-foreground md:block">
        Your JSON stays in this browser
      </p>
      <div className="ml-auto flex items-center gap-1">
        <IconLink icon={Coffee} label="Buy me a coffee" href={BUY_ME_A_COFFEE_URL} />
        <IconAction icon={Trash2} label="Clear both panels and saved copies" onClick={onClearAll} />
        <ThemeToggle />
        <Button
          className="ml-1"
          variant={isComparing ? 'outline' : 'default'}
          onClick={onToggleCompare}
        >
          <GitCompareArrows aria-hidden />
          {isComparing ? (
            <span>
              Stop<span className="sr-only sm:not-sr-only"> comparing</span>
            </span>
          ) : (
            'Compare'
          )}
        </Button>
      </div>
    </header>
  )
}
