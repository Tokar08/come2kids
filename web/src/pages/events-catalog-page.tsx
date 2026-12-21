import { useEffect, useState } from 'react'
import { Ticket } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { Alert, Button, Pagination, Search } from '@/components'
import {
  CATALOG_CITIES,
  CATALOG_PAGE_SIZE,
  CatalogFilters,
  CategoryChips,
  CatalogEventCard,
  fetchCategories,
  fetchEvents,
} from '@/components/event'
import type { CategoryWithCount, EventListItem, EventsQuery } from '@/components/event'
import {
  catalogSearchPlaceholder,
  catalogStrings,
  eventStrings,
  searchButtonLabel,
} from '@/layouts/strings'
import type { Pagination as PaginationContract } from '@/types'
import { useLocale } from '@/utils'

type LoadStatus = 'loading' | 'error' | 'ready'

interface CatalogState {
  key: string
  status: LoadStatus
  items: EventListItem[]
  pagination: PaginationContract
}

const SORT_OPTIONS = [
  { value: 'date', direction: 'asc' },
  { value: 'created', direction: 'desc' },
] as const

const EMPTY_PAGINATION: PaginationContract = {
  page: 1,
  pageSize: CATALOG_PAGE_SIZE,
  totalCount: 0,
  totalPages: 1,
}

function ErrorBlock({
  title,
  description,
  retryLabel,
  onRetry,
}: {
  title: string
  description: string
  retryLabel: string
  onRetry: () => void
}) {
  return (
    <Alert tone="danger" title={title}>
      <div className="flex flex-col items-start gap-3">
        <span>{description}</span>
        <Button variant="secondary" size="m" onClick={onRetry}>
          {retryLabel}
        </Button>
      </div>
    </Alert>
  )
}

function formatCardDate(
  startAt: string,
  endAt: string | null | undefined,
  locale: string,
  timeZone?: string | null,
): string {
  const intlLocale = locale === 'en' ? 'en-US' : 'uk-UA'
  const tz = timeZone ?? undefined
  const datePart = new Intl.DateTimeFormat(intlLocale, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: tz,
  })
    .format(new Date(startAt))
    .replace(/\.$/, '')
  const timeFormat = new Intl.DateTimeFormat(intlLocale, {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: tz,
  })
  const startTime = timeFormat.format(new Date(startAt))
  if (!endAt) return `${datePart} · ${startTime}`
  return `${datePart} · ${startTime}–${timeFormat.format(new Date(endAt))}`
}

function SearchRow({
  initial,
  placeholder,
  buttonLabel,
  ariaLabel,
  onSubmit,
}: {
  initial: string
  placeholder: string
  buttonLabel: string
  ariaLabel: string
  onSubmit: (value: string) => void
}) {
  const [draft, setDraft] = useState(initial)
  return (
    <Search
      placeholder={placeholder}
      buttonLabel={buttonLabel}
      ariaLabel={ariaLabel}
      value={draft}
      onChange={setDraft}
      onSubmit={onSubmit}
    />
  )
}

export function EventsCatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { locale } = useLocale()
  const strings = catalogStrings[locale]
  const shared = eventStrings[locale]

  const q = searchParams.get('q') ?? ''
  const category = searchParams.get('category') ?? ''
  const city = searchParams.get('city') ?? ''
  const from = searchParams.get('from') ?? ''
  const to = searchParams.get('to') ?? ''
  const format = searchParams.get('format') ?? ''
  const sort = searchParams.get('sort') ?? 'date'
  const page = Math.max(1, Number(searchParams.get('page') ?? '1') || 1)

  const [catalog, setCatalog] = useState<CatalogState>({
    key: '',
    status: 'loading',
    items: [],
    pagination: EMPTY_PAGINATION,
  })
  const [attempt, setAttempt] = useState(0)
  const [categories, setCategories] = useState<{
    status: LoadStatus
    items: CategoryWithCount[]
  }>({ status: 'loading', items: [] })
  const [categoriesAttempt, setCategoriesAttempt] = useState(0)

  const requestKey = [q, category, city, from, to, format, sort, page, locale].join('|')
  const status = catalog.key === requestKey ? catalog.status : 'loading'

  useEffect(() => {
    const controller = new AbortController()
    const sortOption = SORT_OPTIONS.find((option) => option.value === sort) ?? SORT_OPTIONS[0]
    const query: EventsQuery = {
      page,
      pageSize: CATALOG_PAGE_SIZE,
      sort: sortOption.value,
      direction: sortOption.direction,
      locale,
    }
    if (q) query.q = q
    if (category) query.category_id = Number(category)
    if (city) query.city = city
    if (from) query.date_from = from
    if (to) query.date_to = to
    if (format) query.location_type = format
    fetchEvents(query, controller.signal)
      .then((response) => {
        setCatalog({
          key: requestKey,
          status: 'ready',
          items: response.data,
          pagination: response.pagination,
        })
      })
      .catch(() => {
        if (controller.signal.aborted) return
        setCatalog((prev) => ({ ...prev, key: requestKey, status: 'error' }))
      })
    return () => controller.abort()
  }, [q, category, city, from, to, format, sort, page, locale, requestKey, attempt])

  useEffect(() => {
    const controller = new AbortController()
    fetchCategories(locale, controller.signal)
      .then((response) => setCategories({ status: 'ready', items: response.data }))
      .catch(() => {
        if (controller.signal.aborted) return
        setCategories((prev) => ({ ...prev, status: 'error' }))
      })
    return () => controller.abort()
  }, [locale, categoriesAttempt])

  function updateParams(patch: Record<string, string | null | undefined>) {
    const next = new URLSearchParams(searchParams)
    for (const [key, value] of Object.entries(patch)) {
      if (value === null || value === undefined || value === '') next.delete(key)
      else next.set(key, value)
    }
    if (!('page' in patch)) next.delete('page')
    setSearchParams(next)
  }

  function retryCatalog() {
    setCatalog((prev) => ({ ...prev, key: '', status: 'loading' }))
    setAttempt((prev) => prev + 1)
  }

  function retryCategories() {
    setCategories((prev) => ({ ...prev, status: 'loading' }))
    setCategoriesAttempt((prev) => prev + 1)
  }

  function resetFilters() {
    setSearchParams({})
  }

  const totalCategoryCount = categories.items.reduce(
    (sum, item) => sum + (item.events_count ?? 0),
    0,
  )
  const topCategories = categories.items
    .filter((item) => (item.events_count ?? 0) > 0)
    .sort((a, b) => (b.events_count ?? 0) - (a.events_count ?? 0))
    .slice(0, 7)
  const chipItems = [
    { id: 'all', label: strings.allCategoriesLabel, count: totalCategoryCount },
    ...topCategories.map((item) => ({
      id: String(item.id),
      label: item.name ?? '',
      count: item.events_count ?? 0,
    })),
  ]
  const cityOptions = [
    { value: '', label: strings.allCitiesLabel },
    ...CATALOG_CITIES.map((cityName) => ({ value: cityName, label: cityName })),
  ]
  const formatOptions = [
    { value: '', label: strings.anyFormatLabel },
    { value: 'offline', label: strings.formatOffline },
    { value: 'online', label: strings.formatOnline },
  ]
  const sortLabels: Record<string, string> = {
    date: strings.sortDate,
    created: strings.sortCreated,
  }
  const sortOptions = SORT_OPTIONS.map((option) => ({
    value: option.value,
    label: sortLabels[option.value],
  }))

  return (
    <div className="mx-auto max-w-content px-6 py-8">
      <div className="flex flex-col gap-6">
        <header className="flex flex-col gap-3">
          <p className="typo-overline text-brand">{strings.eyebrow}</p>
          <h1 className="typo-h1 text-ink-900">{strings.title}</h1>
          <p className="max-w-2xl text-base text-ink-600">{strings.subtitle}</p>
        </header>

        <SearchRow
          key={`${q}|${locale}`}
          initial={q}
          placeholder={catalogSearchPlaceholder[locale]}
          buttonLabel={searchButtonLabel[locale]}
          ariaLabel={strings.searchAriaLabel}
          onSubmit={(value) => updateParams({ q: value || null })}
        />

        {categories.status === 'loading' && (
          <div
            aria-hidden="true"
            className="h-10 w-1/3 animate-pulse rounded-full bg-surface-subtle"
          />
        )}
        {categories.status === 'error' && (
          <ErrorBlock
            title={strings.errorTitle}
            description={strings.errorDescription}
            retryLabel={strings.retryLabel}
            onRetry={retryCategories}
          />
        )}
        {categories.status === 'ready' && (
          <CategoryChips
            items={chipItems}
            activeId={category || 'all'}
            onSelect={(id) => updateParams({ category: id === 'all' ? null : id })}
            ariaLabel={strings.categoriesAriaLabel}
          />
        )}

        <CatalogFilters
          city={city}
          from={from}
          to={to}
          format={format}
          sort={sort}
          cityOptions={cityOptions}
          formatOptions={formatOptions}
          sortOptions={sortOptions}
          cityLabel={strings.cityLabel}
          fromLabel={strings.fromLabel}
          toLabel={strings.toLabel}
          formatLabel={strings.formatLabel}
          sortLabel={strings.sortLabel}
          onChange={(patch) => updateParams(patch)}
        />

        {status === 'loading' && (
          <div
            aria-busy="true"
            aria-label={strings.loadingLabel}
            className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {Array.from({ length: CATALOG_PAGE_SIZE }, (_, index) => (
              <div
                key={index}
                className="animate-pulse rounded-lg bg-surface-raised p-5 shadow-elevation-1"
              >
                <div className="aspect-[16/10] rounded-md bg-surface-subtle" />
                <div className="mt-4 flex flex-col gap-3">
                  <div className="h-4 w-3/4 rounded-full bg-surface-subtle" />
                  <div className="h-4 w-1/2 rounded-full bg-surface-subtle" />
                  <div className="h-4 w-2/3 rounded-full bg-surface-subtle" />
                </div>
              </div>
            ))}
          </div>
        )}

        {status === 'error' && (
          <ErrorBlock
            title={strings.errorTitle}
            description={strings.errorDescription}
            retryLabel={strings.retryLabel}
            onRetry={retryCatalog}
          />
        )}

        {status === 'ready' && catalog.items.length === 0 && (
          <div className="flex flex-col items-center gap-4 rounded-lg bg-surface-raised px-6 py-16 text-center shadow-elevation-1">
            <span
              aria-hidden="true"
              className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-brand-subtle text-brand"
            >
              <Ticket size={24} strokeWidth={2} />
            </span>
            <h2 className="typo-h3 text-ink-900">{strings.emptyTitle}</h2>
            <p className="text-sm text-ink-600">{strings.emptyHint}</p>
            <Button variant="primary" onClick={resetFilters}>
              {strings.resetLabel}
            </Button>
          </div>
        )}

        {status === 'ready' && catalog.items.length > 0 && (
          <>
            <p role="status" className="text-sm font-semibold text-ink-600">
              {strings.found(catalog.pagination.totalCount)}
            </p>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {catalog.items.map((item) => (
                <CatalogEventCard
                  key={item.id}
                  title={item.title ?? ''}
                  imageUrl={item.banner_url}
                  imageAlt={item.title ?? ''}
                  categoryChip={item.category?.name}
                  formatChip={
                    item.location_type === 'online' ? strings.formatOnline : strings.formatOffline
                  }
                  dateText={
                    item.start_at
                      ? formatCardDate(item.start_at, item.end_at, locale, item.time_zone)
                      : ''
                  }
                  locationText={
                    item.location_type === 'online'
                      ? strings.formatOnline
                      : [item.address, item.city].filter(Boolean).join(', ')
                  }
                  organizerName={item.organization.name ?? ''}
                  rating={item.average_rating ?? 0}
                  ratingLabel={strings.ratingLabel}
                  reviewsText={shared.reviewsCount(item.reviews_count ?? 0)}
                  detailsHref={`/events/${item.id}`}
                  detailsLabel={strings.detailsLabel}
                />
              ))}
            </div>
            {catalog.pagination.totalPages > 1 && (
              <Pagination
                variant="compact"
                pagination={catalog.pagination}
                onPageChange={(next) => updateParams({ page: String(next) })}
                ariaLabel={strings.pagination.ariaLabel}
                firstLabel={strings.pagination.firstLabel}
                previousLabel={strings.pagination.previousLabel}
                nextLabel={strings.pagination.nextLabel}
                lastLabel={strings.pagination.lastLabel}
                pageLabel={strings.pagination.pageLabel}
              />
            )}
          </>
        )}
      </div>
    </div>
  )
}
