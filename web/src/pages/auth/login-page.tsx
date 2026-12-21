import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Link as RouterLink } from 'react-router-dom'
import { z } from 'zod'

import {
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
import { useDocumentTitle } from '@/utils/use-document-title'
import { i18n } from '@/i18n'

const loginSchema = z.object({
  email: emailSchema,
  password: z
    .string({ error: () => i18n.t('required', { ns: 'validation' }) })
    .min(1, { error: () => i18n.t('required', { ns: 'validation' }) }),
})

type LoginFormValues = z.infer<typeof loginSchema>

export function LoginPage() {
  const { t } = useTranslation('auth')
  const { login } = useAuth()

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
    formState: { errors, isSubmitting },
  } = form

  const handleSubmit = async (values: LoginFormValues) => {
    await login(values)
  }

  return (
    <div className="px-4 py-12 sm:py-16">
      <AuthCard
        title={t('login.title')}
        subtitle={t('login.subtitle')}
        footer={
          <>
            {t('login.noAccount')}{' '}
            <Link as={RouterLink} to="/register">
              {t('login.registerLink')}
            </Link>
          </>
        }
      >
        <Form form={form} onSubmit={handleSubmit} className="gap-6">
          <Input
            label={t('login.emailLabel')}
            type="email"
            autoComplete="email"
            placeholder={t('login.emailPlaceholder')}
            leftIcon={<MailIcon />}
            disabled={isSubmitting}
            error={errors.email?.message}
            {...register('email')}
          />

          <PasswordInput
            label={t('login.passwordLabel')}
            autoComplete="current-password"
            placeholder={t('login.passwordPlaceholder')}
            disabled={isSubmitting}
            error={errors.password?.message}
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
