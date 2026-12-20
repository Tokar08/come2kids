import { useState } from 'react'
import type { FormEvent } from 'react'
import { Search as SearchIcon } from 'lucide-react'
import { Input } from '@/components/form'
import { Button } from '@/components/ui'

export interface SearchProps {
  placeholder: string
  buttonLabel: string
  ariaLabel: string
  value?: string
  onChange?: (value: string) => void
  onSubmit: (value: string) => void
}

export function Search({
  placeholder,
  buttonLabel,
  ariaLabel,
  value,
  onChange,
  onSubmit,
}: SearchProps) {
  const [internalValue, setInternalValue] = useState('')
  const currentValue = value ?? internalValue

  function handleChange(nextValue: string) {
    if (value === undefined) {
      setInternalValue(nextValue)
    }
    onChange?.(nextValue)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSubmit(currentValue)
  }

  return (
    <form role="search" onSubmit={handleSubmit} className="flex items-center gap-2">
      <Input
        type="search"
        placeholder={placeholder}
        aria-label={ariaLabel}
        value={currentValue}
        onChange={(event) => handleChange(event.target.value)}
        leftIcon={<SearchIcon size={24} strokeWidth={2} aria-hidden="true" />}
        containerClassName="min-w-0 flex-1 [&>div]:h-10"
      />
      <Button type="submit" variant="brand" size="md" className="h-10! px-5!">
        {buttonLabel}
      </Button>
    </form>
  )
}
