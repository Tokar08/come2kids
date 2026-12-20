import { useState } from 'react'
import { Send } from 'lucide-react'

import { Textarea } from '@/components/form'
import { Button, Icon } from '@/components/ui'

export interface AnswerFormProps {
  /** Optional heading above the field, e.g. «Відповідь на питання · Марія Литвин» (S4.09). */
  title?: string
  label: string
  submitLabel: string
  cancelLabel: string
  requiredMessage: string
  maxLength?: number
  onCancel: () => void
  /** Sends the answer; a rejected promise keeps the form open with the error message. */
  onSubmit: (text: string) => Promise<unknown>
  errorMessageOf: (error: unknown) => string
}

/** Figma «Answer form» (563:16938): strong-bordered card with textarea, send + cancel. */
export function AnswerForm({
  title,
  label,
  submitLabel,
  cancelLabel,
  requiredMessage,
  maxLength = 2000,
  onCancel,
  onSubmit,
  errorMessageOf,
}: AnswerFormProps) {
  const [text, setText] = useState('')
  const [error, setError] = useState<string>()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const submit = async () => {
    const trimmed = text.trim()
    if (!trimmed) {
      setError(requiredMessage)
      return
    }
    setIsSubmitting(true)
    try {
      await onSubmit(trimmed)
    } catch (submitError) {
      setError(errorMessageOf(submitError))
      setIsSubmitting(false)
    }
  }

  return (
    <form
      className="flex flex-col gap-3 rounded-lg border-2 border-border-strong bg-bg-page p-6"
      onSubmit={(event) => {
        event.preventDefault()
        void submit()
      }}
    >
      {title && <p className="typo-label-m text-text-primary">{title}</p>}
      <Textarea
        autoFocus
        label={label}
        value={text}
        maxLength={maxLength}
        error={error}
        onChange={(event) => {
          setText(event.target.value)
          if (error) setError(undefined)
        }}
      />
      <div className="flex gap-3">
        <Button type="submit" size="m" isLoading={isSubmitting} leadingIcon={<Icon icon={Send} />}>
          {submitLabel}
        </Button>
        <Button variant="ghost" size="m" onClick={onCancel}>
          {cancelLabel}
        </Button>
      </div>
    </form>
  )
}
