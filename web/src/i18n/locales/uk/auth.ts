export const auth = {
  login: {
    pageTitle: 'Вхід',
    title: 'Вхід',
    subtitle: 'Раді бачити вас знову!',
    emailLabel: 'Email',
    emailPlaceholder: 'olena@gmail.com',
    passwordLabel: 'Пароль',
    showPassword: 'Показати пароль',
    hidePassword: 'Сховати пароль',
    forgotPassword: 'Забули пароль?',
    submit: 'Увійти',
    noAccount: 'Ще не маєте акаунта?',
    registerLink: 'Зареєструватися',
    errors: {
      invalidCredentialsTitle: 'Невірний email або пароль',
      invalidCredentialsDescription: 'Перевірте дані й спробуйте ще раз.',
      checkEmail: 'Перевірте email',
      checkPassword: 'Перевірте пароль',
      emailNotConfirmedTitle: 'Підтвердіть email',
      emailNotConfirmedDescription:
        'Ми надіслали лист на {{email}}. Перейдіть за посиланням у ньому.',
      resendConfirmation: 'Надіслати лист ще раз',
      resendingConfirmation: 'Надсилаємо...',
      resendCooldown: 'Надіслати повторно через {{seconds}} с',
      resendSuccess:
        'Якщо цей акаунт усе ще потребує підтвердження, ми надіслали новий лист на {{email}}. Це може зайняти кілька хвилин.',
      resendError: 'Не вдалося надіслати лист. Спробуйте ще раз пізніше.',
      tooManyRequestsTitle: 'Забагато спроб входу',
      tooManyRequestsDescription: 'Спробуйте ще раз через кілька хвилин.',
      genericTitle: 'Не вдалося увійти',
    },
  },
} as const
