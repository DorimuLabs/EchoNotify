import { Select } from '@base-ui/react/select'
import { Check, ChevronDown } from 'lucide-react'

type Props<T extends string> = {
  label: string
  field: string
  value: T
  options: { value: T; label: string }[]
  disabled: boolean
  onChange: (value: T) => void
}

export function NotificationSelect<T extends string>({ label, field, value, options, disabled, onChange }: Props<T>) {
  return (
    <Select.Root<T> value={value} items={options} disabled={disabled}
      onValueChange={next => { if (next !== null) onChange(next) }}>
      <Select.Label className="notification-label">{label} <small>{field}</small></Select.Label>
      <Select.Trigger className="notification-trigger">
        <Select.Value />
        {value && <small>{value}</small>}
        <Select.Icon className="ms-auto"><ChevronDown size={16} /></Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Positioner className="z-50" alignItemWithTrigger={false} sideOffset={6}>
          <Select.Popup className="notification-menu">
            <Select.List>
              {options.map(option => (
                <Select.Item key={option.value} value={option.value} className="notification-option">
                  <Select.ItemText>{option.label}</Select.ItemText>
                  {option.value && <small>{option.value}</small>}
                  <Select.ItemIndicator className="ms-auto"><Check size={16} /></Select.ItemIndicator>
                </Select.Item>
              ))}
            </Select.List>
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  )
}
