import { AlignLeft, Check, ChevronDown } from 'lucide-react'
import { DropdownMenu } from 'radix-ui'
import { IconAction } from '@/components/IconAction'
import { Button } from '@/components/ui/button'
import { FORMAT_STYLE, type FormatStyle } from '../constants'

interface FormatControlProps {
  formatStyle: FormatStyle
  isReady: boolean
  cannotFormat: boolean
  onFormat: (formatStyle: FormatStyle) => void
  onFormatStyleChange: (formatStyle: FormatStyle) => void
}

const FORMAT_STYLE_OPTIONS = [
  {
    value: FORMAT_STYLE.EXPANDED,
    label: 'Expanded',
    hint: 'Every property and item on its own line',
  },
  {
    value: FORMAT_STYLE.COMPACT,
    label: 'Compact',
    hint: 'Short objects and arrays stay on one line',
  },
]

export function FormatControl({
  formatStyle,
  isReady,
  cannotFormat,
  onFormat,
  onFormatStyleChange,
}: FormatControlProps) {
  const activeOption = FORMAT_STYLE_OPTIONS.find(({ value }) => value === formatStyle)

  function handleSelect(newStyle: FormatStyle) {
    onFormatStyleChange(newStyle)
    if (!cannotFormat) onFormat(newStyle)
  }

  return (
    <div role="group" aria-label="Format" className="flex items-center">
      <IconAction
        icon={AlignLeft}
        label="Format"
        text="Format"
        hint={`${activeOption?.label}: ${activeOption?.hint.toLowerCase()}`}
        isDisabled={cannotFormat}
        onClick={() => onFormat(formatStyle)}
      />
      <DropdownMenu.Root modal={false}>
        <DropdownMenu.Trigger asChild>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Format style"
            title="Format style"
            disabled={!isReady}
            className="w-6 data-[state=open]:bg-accent"
          >
            <ChevronDown className="size-3.5" aria-hidden />
          </Button>
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content
            align="start"
            sideOffset={6}
            collisionPadding={16}
            className="z-50 w-72 rounded-md border bg-popover p-1 text-foreground shadow-md"
          >
            <DropdownMenu.RadioGroup value={formatStyle}>
              {FORMAT_STYLE_OPTIONS.map(({ value, label, hint }) => (
                <DropdownMenu.RadioItem
                  key={value}
                  value={value}
                  className="relative cursor-pointer rounded-[6px] py-2 pr-3 pl-8 text-sm outline-none data-[highlighted]:bg-accent"
                  onSelect={() => handleSelect(value)}
                >
                  <DropdownMenu.ItemIndicator className="absolute top-2.5 left-2">
                    <Check className="size-4" aria-hidden />
                  </DropdownMenu.ItemIndicator>
                  <span className="block font-medium">{label}</span>
                  <span className="block text-xs text-muted-foreground">{hint}</span>
                </DropdownMenu.RadioItem>
              ))}
            </DropdownMenu.RadioGroup>
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
    </div>
  )
}
