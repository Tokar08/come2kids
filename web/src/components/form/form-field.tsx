import type { ReactElement } from 'react'
import {
  Controller,
  useFormContext,
  type Control,
  type ControllerFieldState,
  type ControllerRenderProps,
  type FieldPath,
  type FieldValues,
  type UseFormStateReturn,
} from 'react-hook-form'

export interface FormFieldRenderProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> {
  field: ControllerRenderProps<TFieldValues, TName>
  fieldState: ControllerFieldState
  formState: UseFormStateReturn<TFieldValues>
  error: string | undefined
}

export interface FormFieldProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
  TContext = unknown,
  TTransformedValues = TFieldValues,
> {
  name: TName
  control?: Control<TFieldValues, TContext, TTransformedValues>
  disabled?: boolean
  render: (props: FormFieldRenderProps<TFieldValues, TName>) => ReactElement
}

export function FormField<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
  TContext = unknown,
  TTransformedValues = TFieldValues,
>({
  name,
  control,
  disabled,
  render,
}: FormFieldProps<TFieldValues, TName, TContext, TTransformedValues>) {
  const formContext = useFormContext<TFieldValues, TContext, TTransformedValues>()
  const resolvedControl = control ?? formContext?.control

  if (!resolvedControl) {
    throw new Error(`FormField "${name}" must be used inside <Form> or receive a "control" prop.`)
  }

  return (
    <Controller
      name={name}
      control={resolvedControl}
      disabled={disabled}
      render={({ field, fieldState, formState }) =>
        render({
          field,
          fieldState,
          formState,
          error: fieldState.error?.message,
        })
      }
    />
  )
}
