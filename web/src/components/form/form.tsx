import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import {
  FormProvider,
  type FieldValues,
  type SubmitErrorHandler,
  type SubmitHandler,
  type UseFormReturn,
} from 'react-hook-form'
import { cn } from '@/utils'
import { applyApiErrors, type ApplyApiErrorsOptions } from './apply-api-errors'

export interface FormProps<
  TFieldValues extends FieldValues,
  TContext = unknown,
  TTransformedValues = TFieldValues,
> extends Omit<ComponentPropsWithoutRef<'form'>, 'onSubmit' | 'onInvalid'> {
  form: UseFormReturn<TFieldValues, TContext, TTransformedValues>
  onSubmit: SubmitHandler<TTransformedValues>
  onInvalid?: SubmitErrorHandler<TFieldValues>
  /** Automatically maps rejected API errors via `applyApiErrors`. Defaults to `true`. */
  handleApiErrors?: boolean
  apiErrorOptions?: ApplyApiErrorsOptions<TFieldValues>
  /** Invoked when `onSubmit` rejects and `handleApiErrors` is enabled. */
  onSubmitError?: (error: unknown, generalMessage: string | null) => void
  /** External form-level error message (takes precedence over `root.serverError`). */
  formError?: string | null
  /** Renders the root/form-level error banner above fields. Defaults to `true`. */
  showRootError?: boolean
  children: ReactNode
}

export function Form<
  TFieldValues extends FieldValues,
  TContext = unknown,
  TTransformedValues = TFieldValues,
>({
  form,
  onSubmit,
  onInvalid,
  handleApiErrors = true,
  apiErrorOptions,
  onSubmitError,
  formError,
  showRootError = true,
  className,
  children,
  ...props
}: FormProps<TFieldValues, TContext, TTransformedValues>) {
  const handleValidSubmit: SubmitHandler<TTransformedValues> = async (values, event) => {
    form.clearErrors('root')

    if (!handleApiErrors) {
      await onSubmit(values, event)
      return
    }

    try {
      await onSubmit(values, event)
    } catch (error: unknown) {
      const generalMessage = applyApiErrors(error, form.setError, apiErrorOptions)
      if (generalMessage) {
        form.setError('root.serverError', { type: 'server', message: generalMessage })
      }
      onSubmitError?.(error, generalMessage)
    }
  }

  const rootError =
    formError ??
    form.formState.errors.root?.serverError?.message ??
    form.formState.errors.root?.message

  return (
    <FormProvider {...form}>
      <form
        noValidate
        onSubmit={form.handleSubmit(handleValidSubmit, onInvalid)}
        className={cn('flex flex-col gap-4', className)}
        {...props}
      >
        {showRootError && rootError && (
          <div
            role="alert"
            className="rounded-lg border border-border-danger bg-bg-danger px-4 py-3 typo-body-s text-text-danger"
          >
            {rootError}
          </div>
        )}
        {children}
      </form>
    </FormProvider>
  )
}
