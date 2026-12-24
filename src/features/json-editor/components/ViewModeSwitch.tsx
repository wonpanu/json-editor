import { ToggleGroup } from 'radix-ui'
import { SEGMENT_ITEM, SEGMENT_TRACK } from '@/components/segmentStyles'
import { cn } from '@/utils/cn'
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
      className={cn(SEGMENT_TRACK)}
      onValueChange={handleValueChange}
    >
      {VIEW_MODE_OPTIONS.map(({ value, label }) => (
        <ToggleGroup.Item key={value} value={value} className={cn(SEGMENT_ITEM)}>
          {label}
        </ToggleGroup.Item>
      ))}
    </ToggleGroup.Root>
  )
}
