import { ToggleGroup } from 'radix-ui'
import { VIEW_MODE, type ViewMode } from '../constants'

interface ViewModeSwitchProps {
  mode: ViewMode
  isDisabled: boolean
  onModeChange: (mode: ViewMode) => void
}

const VIEW_MODE_OPTIONS = [
  { value: VIEW_MODE.TEXT, label: 'Text' },
  { value: VIEW_MODE.TREE, label: 'Tree' },
]

export function ViewModeSwitch({ mode, isDisabled, onModeChange }: ViewModeSwitchProps) {
  function handleValueChange(value: string) {
    const selectedOption = VIEW_MODE_OPTIONS.find((option) => option.value === value)
    if (selectedOption !== undefined) onModeChange(selectedOption.value)
  }

  return (
    <ToggleGroup.Root
      type="single"
      value={mode}
      disabled={isDisabled}
      aria-label="View"
      className="mr-1 flex h-8 items-center rounded-md bg-muted p-0.5"
      onValueChange={handleValueChange}
    >
      {VIEW_MODE_OPTIONS.map(({ value, label }) => (
        <ToggleGroup.Item
          key={value}
          value={value}
          className="h-7 cursor-pointer rounded-[6px] px-3 text-sm font-medium text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring data-[state=on]:bg-card data-[state=on]:text-foreground data-[state=on]:shadow-sm"
        >
          {label}
        </ToggleGroup.Item>
      ))}
    </ToggleGroup.Root>
  )
}
