import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { useEffect, useRef, useState } from 'react'

import {
  Alert,
  applyApiErrors,
  AuthCard,
  Button,
  emailSchema,
  Form,
  Input,
  Link,
  LogInIcon,
  MailIcon,
  PasswordInput,
} from '@/components'
import { useAuth } from '@/context'
import { i18n } from '@/i18n'
import { ApiRequestError, resendConfirmation } from '@/services'
import { useDocumentTitle } from '@/utils/use-document-title'

import type { BlockedLocationState } from './blocked-page'

const loginSchema = z.object({
  email: emailSchema,
  password: z
    .string({ error: () => i18n.t('required', { ns: 'validation' }) })
    .min(1, { error: () => i18n.t('required', { ns: 'validation' }) }),
})

type LoginFormValues = z.infer<typeof loginSchema>

type LoginErrorState =
  | { type: 'invalid_credentials' }
  | { type: 'email_not_confirmed'; email: string }
  | { type: 'too_many_requests' }
  | { type: 'generic'; message?: string }

type ResendStatus = 'idle' | 'sending' | 'sent' | 'error'
type ResendErrorReason = 'rate_limited' | 'generic'

const RESEND_COOLDOWN_SECONDS = 60

export function LoginPage() {
  const { t } = useTranslation('auth')
  const { login } = useAuth()
  const navigate = useNavigate()

  const resendRequestId = useRef(0)
  const [loginError, setLoginError] = useState<LoginErrorState | null>(null)
  const [resendStatus, setResendStatus] = useState<ResendStatus>('idle')
  const [resendErrorReason, setResendErrorReason] = useState<ResendErrorReason | null>(null)
  const [resendCooldown, setResendCooldown] = useState(0)

  useEffect(() => {
    if (resendCooldown <= 0) return

    const timerId = window.setInterval(() => {
      setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1))
    }, 1000)

    return () => window.clearInterval(timerId)
  }, [resendCooldown])

  useDocumentTitle(t('login.pageTitle'))

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  })

  const {
    register,
    setError,
    formState: { errors, isSubmitting },
  } = form

  const resetSubmissionState = () => {
    resendRequestId.current += 1
    setResendCooldown(0)
    setLoginError(null)
    setResendStatus('idle')
    setResendErrorReason(null)
  }

  const handleSubmit = async (values: LoginFormValues) => {
    resetSubmissionState()

    try {
      await login({ ...values, email: values.email ?? '' })
    } catch (error: unknown) {
      if (error instanceof ApiRequestError) {
        if (error.status === 401 || error.code === 'INVALID_CREDENTIALS') {
          setLoginError({ type: 'invalid_credentials' })
          return
        }

        if (error.status === 403 && error.code === 'EMAIL_NOT_CONFIRMED') {
          setLoginError({ type: 'email_not_confirmed', email: values.email })
          return
        }

        if (error.status === 403 && error.code === 'USER_BLOCKED') {
          const blockReason = error.details?.find(
            (detail) => detail.field === 'block_reason',
          )?.message

          const blockedState: BlockedLocationState = {
            appealToken: error.appealToken,
            appealTokenExpiresIn: error.appealTokenExpiresIn,
            blockReason,
          }

          navigate('/blocked', {
            replace: true,
            state: blockedState,
          })
          return
        }

        if (error.status === 429 || error.code === 'TOO_MANY_REQUESTS') {
          setLoginError({ type: 'too_many_requests' })
          return
        }

        if (error.status === 422) {
          const generalMessage = applyApiErrors(error, setError)
          if (generalMessage) {
            setLoginError({ type: 'generic', message: generalMessage })
          }
          return
        }
      }

      setLoginError({ type: 'generic' })
    }
  }

  const handleResendConfirmation = async (email: string) => {
    if (resendStatus === 'sending' || resendCooldown > 0) return

    const requestId = resendRequestId.current + 1
    resendRequestId.current = requestId
    setResendStatus('sending')
    setResendErrorReason(null)

    try {
      await resendConfirmation(email)
      if (requestId !== resendRequestId.current) return
      setResendStatus('sent')
      setResendCooldown(RESEND_COOLDOWN_SECONDS)
    } catch (error: unknown) {
      if (requestId !== resendRequestId.current) return
      setResendStatus('error')
      if (error instanceof ApiRequestError && error.status === 429) {
        setResendErrorReason('rate_limited')
      } else {
        setResendErrorReason('generic')
      }
    }
  }

  const renderAlert = () => {
    if (!loginError) return null

    if (loginError.type === 'invalid_credentials') {
      return (
        <Alert tone="danger" title={t('login.errors.invalidCredentialsTitle')}>
          {t('login.errors.invalidCredentialsDescription')}
        </Alert>
      )
    }

    if (loginError.type === 'email_not_confirmed') {
      const isResendDisabled = resendStatus === 'sending' || resendCooldown > 0
      const resendLabel =
        resendStatus === 'sending'
          ? t('login.errors.resendingConfirmation')
          : resendCooldown > 0
            ? t('login.errors.resendCooldown', { seconds: resendCooldown })
            : t('login.errors.resendConfirmation')

      return (
        <Alert
          tone="accent"
          title={t('login.errors.emailNotConfirmedTitle')}
          action={
            <div className="mt-1 flex flex-col items-start gap-1">
              <Link
                as="button"
                type="button"
                arrow={!isResendDisabled}
                disabled={isResendDisabled}
                onClick={() => void handleResendConfirmation(loginError.email)}
                className="cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
              >
                {resendLabel}
              </Link>

              {resendStatus === 'sent' && (
                <p role="status" className="typo-body-s text-text-success">
                  {t('login.errors.resendSuccess', { email: loginError.email })}
                </p>
              )}

              {resendStatus === 'error' && resendErrorReason && (
                <p role="alert" className="typo-body-s text-text-danger">
                  {resendErrorReason === 'rate_limited'
                    ? t('login.errors.tooManyRequestsDescription')
                    : t('login.errors.resendError')}
                </p>
              )}
            </div>
          }
        >
          {t('login.errors.emailNotConfirmedDescription', { email: loginError.email })}
        </Alert>
      )
    }

    if (loginError.type === 'too_many_requests') {
      return (
        <Alert tone="danger" title={t('login.errors.tooManyRequestsTitle')}>
          {t('login.errors.tooManyRequestsDescription')}
        </Alert>
      )
    }

    return (
      <Alert tone="danger" title={t('login.errors.genericTitle')}>
        {loginError.message ?? t('serverError', { ns: 'validation' })}
      </Alert>
    )
  }

  const isInvalidCredentials = loginError?.type === 'invalid_credentials'
  const emailError =
    errors.email?.message ?? (isInvalidCredentials ? t('login.errors.checkEmail') : undefined)
  const passwordError =
    errors.password?.message ?? (isInvalidCredentials ? t('login.errors.checkPassword') : undefined)

  return (
    <div className="px-4 py-12 sm:py-16">
      <AuthCard
        title={t('login.title')}
        subtitle={loginError ? undefined : t('login.subtitle')}
        footer={
          <>
            {t('login.noAccount')}{' '}
            <Link as={RouterLink} to="/register">
              {t('login.registerLink')}
            </Link>
          </>
        }
      >
        {renderAlert()}

        <Form
          form={form}
          onSubmit={handleSubmit}
          onInvalid={resetSubmissionState}
          handleApiErrors={false}
          showRootError={false}
          className="gap-6"
        >
          <Input
            label={t('login.emailLabel')}
            type="email"
            autoComplete="username"
            placeholder={t('login.emailPlaceholder')}
            leftIcon={<MailIcon />}
            readOnly={isSubmitting}
            error={emailError}
            {...register('email')}
          />

          <PasswordInput
            label={t('login.passwordLabel')}
            autoComplete="current-password"
            readOnly={isSubmitting}
            showPasswordLabel={t('login.showPassword')}
            hidePasswordLabel={t('login.hidePassword')}
            error={passwordError}
            {...register('password')}
          />

          <div className="flex justify-end">
            <Link as={RouterLink} to="/forgot-password">
              {t('login.forgotPassword')}
            </Link>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="l"
            fullWidth
            leadingIcon={<LogInIcon />}
            isLoading={isSubmitting}
          >
            {t('login.submit')}
          </Button>
        </Form>
      </AuthCard>
    </div>
  )
}
