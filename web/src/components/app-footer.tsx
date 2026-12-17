import logo from '@/assets/come2kids-logo.svg'
import { FooterColumn } from '@/components/footer-column'

const FOOTER_SECTIONS = [
  {
    title: 'Платформа',
    links: [
      { label: 'Події', href: '/events' },
      { label: 'Організації', href: '/organizations' },
      { label: 'Питання та відповіді', href: '/faq' },
    ],
  },
  {
    title: 'Організаторам',
    links: [
      { label: 'Створити організацію', href: '/organizations/create' },
      { label: 'Кабінет організації', href: '/organizations/my' },
    ],
  },
  {
    title: 'Акаунт',
    links: [
      { label: 'Увійти', href: '/login' },
      { label: 'Реєстрація', href: '/register' },
      { label: 'Відновити пароль', href: '/forgot-password' },
    ],
  },
]

export function AppFooter() {
  return (
    <footer className="bg-surface">
      <div className="mx-auto w-full max-w-[1440px] px-[120px] py-16 flex flex-col gap-12">
        <div className="grid grid-cols-[350px_20px_repeat(3,1fr)] gap-16">
          <div>
            <img src={logo} alt="Come2Kids" className="h-7 w-auto" />
            <p className="mt-4 text-xs leading-[1.4] text-ink-400">
              Усі актуальні події для дітей в одному місці. Швидкий пошук за датою й категорією,
              оплата та електронний квиток одразу після оформлення.
            </p>
          </div>
          <div />
          {FOOTER_SECTIONS.map((section) => (
            <FooterColumn key={section.title} title={section.title} links={section.links} />
          ))}
        </div>
        <div className="border-t border-ink-200" />
        <p className="text-xs leading-[1.4] text-ink-400">
          © {new Date().getFullYear()} Come2Kids. Усі права захищено.
        </p>
      </div>
    </footer>
  )
}
