import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { Alert, Button, Modal, Textarea } from '@/components'
import {
  EventAbout,
  EventGallery,
  EventHeader,
  FollowButton,
  OrganizerCard,
  EventQuestionCard,
  RatingStars,
  ReviewCard,
  TicketPanel,
  createQuestion,
  createReservation,
  createReview,
  createSubscription,
  deleteSubscription,
  fetchEvent,
  fetchQuestions,
  fetchReviews,
  fetchSubscriptions,
} from '@/components/event'
import type {
  EventDetails,
  EventQuestion,
  EventReview,
  EventTicketType,
  SubscriptionTarget,
} from '@/components/event'
import { useAuth } from '@/context'
import { eventStrings } from '@/layouts/strings'
import { ApiRequestError } from '@/services'
import { useLocale } from '@/utils'

type LoadStatus = 'loading' | 'error' | 'ready'

interface ReviewsState {
  status: LoadStatus
  items: EventReview[]
  page: number
  totalPages: number
  totalCount: number
}

interface QuestionsState {
  status: LoadStatus
  items: EventQuestion[]
}

const SKELETON_WIDTHS = ['w-full', 'w-3/4', 'w-1/2', 'w-5/6']

function BlockSkeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div aria-hidden="true" className="flex animate-pulse flex-col gap-3">
      {Array.from({ length: lines }, (_, index) => (
        <div
          key={index}
          className={`h-4 rounded-full bg-surface-subtle ${SKELETON_WIDTHS[index % SKELETON_WIDTHS.length]}`}
        />
      ))}
    </div>
  )
}

function ErrorBlock({
  strings,
  onRetry,
}: {
  strings: typeof eventStrings.uk
  onRetry: () => void
}) {
  return (
    <Alert tone="danger" title={strings.errorTitle}>
      <div className="flex flex-col items-start gap-3">
        <span>{strings.errorDescription}</span>
        <Button variant="secondary" size="m" onClick={onRetry}>
          {strings.retryLabel}
        </Button>
      </div>
    </Alert>
  )
}

function formatDateTime(iso: string, locale: string, timeZone?: string | null): string {
  return new Intl.DateTimeFormat(locale === 'en' ? 'en-US' : 'uk-UA', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: timeZone ?? undefined,
  }).format(new Date(iso))
}

function formatDate(iso: string, locale: string): string {
  return new Intl.DateTimeFormat(locale === 'en' ? 'en-US' : 'uk-UA', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(iso))
}

function formatPrice(minorUnits: number, locale: string, strings: typeof eventStrings.uk): string {
  if (minorUnits === 0) return strings.freePrice
  const amount = new Intl.NumberFormat(locale === 'en' ? 'en-US' : 'uk-UA', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(minorUnits / 100)
  return `${amount} ${strings.uahLabel}`
}

function initialsOf(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')
}

function ticketMetaText(
  type: EventTicketType,
  locale: string,
  strings: typeof eventStrings.uk,
): string {
  const parts: string[] = []
  if (type.remaining_quantity > 0) parts.push(strings.remaining(type.remaining_quantity))
  if (type.sale_end_at) parts.push(strings.saleDeadline(formatDate(type.sale_end_at, locale)))
  return parts.join(' · ')
}

export function EventDetailsPage() {
  const { id = '' } = useParams()
  return <EventDetailsView key={id} id={id} />
}

function EventDetailsView({ id }: { id: string }) {
  const eventId = Number(id)
  const { user } = useAuth()
  const { locale } = useLocale()
  const navigate = useNavigate()
  const location = useLocation()
  const strings = eventStrings[locale]

  const [eventStatus, setEventStatus] = useState<LoadStatus>('loading')
  const [event, setEvent] = useState<EventDetails | null>(null)
  const [eventAttempt, setEventAttempt] = useState(0)
  const [isFinished, setIsFinished] = useState(false)

  const [reviews, setReviews] = useState<ReviewsState>({
    status: 'loading',
    items: [],
    page: 1,
    totalPages: 1,
    totalCount: 0,
  })
  const [reviewsAttempt, setReviewsAttempt] = useState(0)
  const [reviewsBusy, setReviewsBusy] = useState(false)

  const [questions, setQuestions] = useState<QuestionsState>({ status: 'loading', items: [] })
  const [questionsAttempt, setQuestionsAttempt] = useState(0)
  const [freshQuestionIds, setFreshQuestionIds] = useState<number[]>([])

  const [eventSubId, setEventSubId] = useState<number | null>(null)
  const [orgSubId, setOrgSubId] = useState<number | null>(null)
  const [subsAttempt, setSubsAttempt] = useState(0)
  const [followBusy, setFollowBusy] = useState<SubscriptionTarget | null>(null)

  const [selectedTypeId, setSelectedTypeId] = useState<number | null>(null)
  const [quantity, setQuantity] = useState(1)

  const [purchaseStatus, setPurchaseStatus] = useState<'idle' | 'busy' | 'success' | 'error'>(
    'idle',
  )
  const [reservationId, setReservationId] = useState<number | null>(null)

  const [reviewOpen, setReviewOpen] = useState(false)
  const [reviewRating, setReviewRating] = useState(0)
  const [reviewText, setReviewText] = useState('')
  const [reviewBusy, setReviewBusy] = useState(false)
  const [reviewError, setReviewError] = useState(false)

  const [questionText, setQuestionText] = useState('')
  const [questionBusy, setQuestionBusy] = useState(false)
  const [questionError, setQuestionError] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    fetchEvent(id, controller.signal)
      .then((response) => {
        setEvent(response.data)
        setEventStatus('ready')
        setIsFinished(
          response.data.end_at ? new Date(response.data.end_at).getTime() < Date.now() : false,
        )
        const firstAvailable = response.data.ticket_types.find(
          (type) => type.remaining_quantity > 0,
        )
        setSelectedTypeId(firstAvailable ? firstAvailable.id : null)
        setQuantity(1)
      })
      .catch(() => {
        if (controller.signal.aborted) return
        setEventStatus('error')
      })
    return () => controller.abort()
  }, [id, eventAttempt])

  useEffect(() => {
    const controller = new AbortController()
    fetchReviews(eventId, 1, controller.signal)
      .then((response) => {
        setReviews({
          status: 'ready',
          items: response.data,
          page: response.pagination.page,
          totalPages: response.pagination.totalPages,
          totalCount: response.pagination.totalCount,
        })
      })
      .catch(() => {
        if (controller.signal.aborted) return
        setReviews((prev) => ({ ...prev, status: 'error' }))
      })
    return () => controller.abort()
  }, [eventId, reviewsAttempt])

  useEffect(() => {
    const controller = new AbortController()
    fetchQuestions(eventId, 1, controller.signal)
      .then((response) => {
        setQuestions({ status: 'ready', items: response.data })
      })
      .catch(() => {
        if (controller.signal.aborted) return
        setQuestions((prev) => ({ ...prev, status: 'error' }))
      })
    return () => controller.abort()
  }, [eventId, questionsAttempt])

  useEffect(() => {
    if (!user || !event) return
    const controller = new AbortController()
    const organizationId = event.organization.id
    void Promise.all([
      fetchSubscriptions('event', controller.signal),
      fetchSubscriptions('organization', controller.signal),
    ])
      .then(([eventSubs, orgSubs]) => {
        setEventSubId(eventSubs.data.find((sub) => sub.target_id === eventId)?.id ?? null)
        setOrgSubId(orgSubs.data.find((sub) => sub.target_id === organizationId)?.id ?? null)
      })
      .catch(() => undefined)
    return () => controller.abort()
  }, [user, event, eventId, subsAttempt])

  const selectedType = event?.ticket_types.find((type) => type.id === selectedTypeId) ?? null
  const isSoldOut = event ? event.ticket_types.every((type) => type.remaining_quantity <= 0) : false
  const purchaseDisabled = isFinished || isSoldOut || !selectedType
  const quantityMax = selectedType ? Math.max(1, selectedType.remaining_quantity) : 1
  const totalText = selectedType
    ? formatPrice(selectedType.price * quantity, locale, strings)
    : strings.totalEmpty

  function requireAuth(): boolean {
    if (user) return true
    navigate('/login', { state: { from: location.pathname } })
    return false
  }

  function retryEvent() {
    setEventStatus('loading')
    setEventAttempt((prev) => prev + 1)
  }

  function retryReviews() {
    setReviews((prev) => ({ ...prev, status: 'loading' }))
    setReviewsAttempt((prev) => prev + 1)
  }

  function retryQuestions() {
    setQuestions((prev) => ({ ...prev, status: 'loading' }))
    setQuestionsAttempt((prev) => prev + 1)
  }

  function handlePurchase() {
    if (!event || !selectedType || purchaseDisabled) return
    if (!requireAuth()) return
    setPurchaseStatus('busy')
    createReservation(event.id, { ticket_type_id: selectedType.id, quantity })
      .then((response) => {
        setReservationId(response.data.id)
        setPurchaseStatus('success')
      })
      .catch(() => setPurchaseStatus('error'))
  }

  function handleFollow(target: SubscriptionTarget) {
    if (!event || !requireAuth()) return
    const targetId = target === 'event' ? event.id : event.organization.id
    const currentId = target === 'event' ? eventSubId : orgSubId
    const setSubId = target === 'event' ? setEventSubId : setOrgSubId
    setFollowBusy(target)
    if (currentId !== null) {
      deleteSubscription(currentId)
        .then(() => setSubId(null))
        .catch(() => undefined)
        .finally(() => setFollowBusy(null))
      return
    }
    createSubscription(target, targetId)
      .then((response) => setSubId(response.data.id))
      .catch((error: unknown) => {
        if (error instanceof ApiRequestError && error.status === 409) {
          setSubsAttempt((prev) => prev + 1)
        }
      })
      .finally(() => setFollowBusy(null))
  }

  function handleShowMoreReviews() {
    if (!event || reviewsBusy || reviews.page >= reviews.totalPages) return
    setReviewsBusy(true)
    fetchReviews(event.id, reviews.page + 1)
      .then((response) => {
        setReviews((prev) => ({
          ...prev,
          items: [...prev.items, ...response.data],
          page: response.pagination.page,
          totalPages: response.pagination.totalPages,
          totalCount: response.pagination.totalCount,
        }))
      })
      .catch(() => undefined)
      .finally(() => setReviewsBusy(false))
  }

  function handleOpenReview() {
    if (!requireAuth()) return
    setReviewError(false)
    setReviewOpen(true)
  }

  function handleSubmitReview() {
    if (!event || reviewRating < 1 || reviewText.trim().length === 0 || reviewBusy) return
    setReviewBusy(true)
    setReviewError(false)
    createReview(event.id, { rating: reviewRating, text: reviewText.trim() })
      .then(() => {
        setReviewOpen(false)
        setReviewRating(0)
        setReviewText('')
        setReviewsAttempt((prev) => prev + 1)
      })
      .catch(() => setReviewError(true))
      .finally(() => setReviewBusy(false))
  }

  function handleSubmitQuestion() {
    if (!event || questionText.trim().length === 0 || questionBusy) return
    if (!requireAuth()) return
    setQuestionBusy(true)
    setQuestionError(false)
    createQuestion(event.id, questionText.trim())
      .then((response) => {
        setQuestions((prev) => ({ status: 'ready', items: [response.data, ...prev.items] }))
        setFreshQuestionIds((prev) => [...prev, response.data.id])
        setQuestionText('')
      })
      .catch(() => setQuestionError(true))
      .finally(() => setQuestionBusy(false))
  }

  if (eventStatus === 'loading') {
    return (
      <div className="mx-auto max-w-content px-6 py-8">
        <div aria-busy="true" aria-label={strings.loadingLabel} className="flex flex-col gap-6">
          <BlockSkeleton lines={4} />
          <div className="aspect-[16/9] w-full animate-pulse rounded-lg bg-surface-subtle" />
          <BlockSkeleton lines={4} />
        </div>
      </div>
    )
  }

  if (eventStatus === 'error' || !event) {
    return (
      <div className="mx-auto max-w-content px-6 py-8">
        <ErrorBlock strings={strings} onRetry={retryEvent} />
      </div>
    )
  }

  const chips = [
    event.category?.name,
    event.location_type === 'online' ? strings.chipOnline : strings.chipOffline,
    event.age_range,
  ].filter((chip): chip is string => Boolean(chip))
  const addressText = [event.address, event.city].filter(Boolean).join(', ') || null
  const orgAddressText =
    [event.organization.address, event.organization.city].filter(Boolean).join(', ') || null
  const orgMetroText = event.organization.metro
    ? `${strings.metroPrefix} ${event.organization.metro}`
    : null
  const paragraphs = (event.description ?? '')
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
  const galleryImages = (event.images ?? []).map((image) => ({ url: image.url, alt: event.title }))
  const ticketOptions = event.ticket_types.map((type) => ({
    id: type.id,
    name: type.name,
    metaText: ticketMetaText(type, locale, strings),
    priceText:
      type.price === 0
        ? strings.freePrice
        : `${formatPrice(type.price, locale, strings)} ${strings.perTicket}`,
    soldOut: type.remaining_quantity <= 0,
  }))
  const organizerProfileHref = `/organizations/${event.organization.slug}`

  return (
    <div className="mx-auto max-w-content px-6 py-8">
      <div className="grid gap-6 lg:grid-cols-[1fr_350px]">
        <div className="flex min-w-0 flex-col gap-8">
          <EventHeader
            title={event.title}
            chips={chips}
            backLabel={strings.backLabel}
            backHref={strings.backHref}
            dateText={formatDateTime(event.start_at, locale, event.time_zone)}
            timeZoneText={event.time_zone}
            addressText={addressText}
            rating={event.average_rating}
            ratingLabel={strings.ratingLabel}
            reviewsText={strings.reviewsCount(event.reviews_count ?? 0)}
            finishedBadge={isFinished ? strings.finishedBadge : null}
          />

          <EventGallery
            images={galleryImages}
            emptyLabel={strings.galleryEmpty}
            previewLabel={strings.previewLabel}
          />

          <EventAbout
            title={strings.aboutTitle}
            paragraphs={paragraphs.length > 0 ? paragraphs : [strings.aboutEmpty]}
            durationLabel={event.duration_minutes ? strings.durationLabel : null}
            durationText={
              event.duration_minutes ? strings.durationText(event.duration_minutes) : null
            }
          />

          <OrganizerCard
            name={event.organization.name}
            addressText={orgAddressText}
            metroText={orgMetroText}
            profileHref={organizerProfileHref}
            profileLabel={strings.organizerProfileLabel}
          />

          <section className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="typo-h3 text-ink-900">
                {strings.reviewsTitle} · {reviews.totalCount}
              </h2>
              <Button variant="secondary" size="m" onClick={handleOpenReview}>
                {strings.leaveReviewLabel}
              </Button>
            </div>

            {reviews.status === 'loading' && <BlockSkeleton lines={3} />}
            {reviews.status === 'error' && <ErrorBlock strings={strings} onRetry={retryReviews} />}
            {reviews.status === 'ready' && reviews.items.length === 0 && (
              <p className="rounded-lg bg-surface-subtle p-5 text-sm text-ink-600">
                {strings.reviewsEmpty}
              </p>
            )}
            {reviews.status === 'ready' && reviews.items.length > 0 && (
              <>
                <div className="flex flex-col gap-3">
                  {reviews.items.map((review) => (
                    <ReviewCard
                      key={review.id}
                      initials={initialsOf(review.author_name)}
                      authorName={review.author_name}
                      dateText={formatDate(review.created_at, locale)}
                      rating={review.rating}
                      ratingLabel={strings.ratingLabel}
                      text={review.text}
                    />
                  ))}
                </div>
                {reviews.page < reviews.totalPages && (
                  <Button
                    variant="ghost"
                    size="m"
                    isLoading={reviewsBusy}
                    onClick={handleShowMoreReviews}
                    className="w-fit"
                  >
                    {strings.showMoreReviewsLabel}
                  </Button>
                )}
              </>
            )}
          </section>

          <section className="flex flex-col gap-4">
            <h2 className="typo-h3 text-ink-900">{strings.questionsTitle}</h2>

            {questions.status === 'loading' && <BlockSkeleton lines={3} />}
            {questions.status === 'error' && (
              <ErrorBlock strings={strings} onRetry={retryQuestions} />
            )}
            {questions.status === 'ready' && questions.items.length === 0 && (
              <p className="rounded-lg bg-surface-subtle p-5 text-sm text-ink-600">
                {strings.questionsEmpty}
              </p>
            )}
            {questions.status === 'ready' && questions.items.length > 0 && (
              <div className="flex flex-col gap-3">
                {questions.items.map((question) => (
                  <EventQuestionCard
                    key={question.id}
                    authorName={question.author_name}
                    dateText={formatDate(question.created_at, locale)}
                    text={question.text}
                    freshLabel={
                      freshQuestionIds.includes(question.id) ? strings.justNowBadge : null
                    }
                    answer={
                      question.answer
                        ? {
                            text: question.answer.text,
                            dateText: formatDate(question.answer.created_at, locale),
                            badgeLabel: strings.organizerBadge,
                          }
                        : null
                    }
                  />
                ))}
              </div>
            )}

            <form
              className="flex flex-col gap-3"
              onSubmit={(formEvent) => {
                formEvent.preventDefault()
                handleSubmitQuestion()
              }}
            >
              <h3 className="typo-h4 text-ink-900">{strings.questionFormTitle}</h3>
              <Textarea
                value={questionText}
                onChange={(changeEvent) => setQuestionText(changeEvent.target.value)}
                placeholder={strings.questionPlaceholder}
                aria-label={strings.questionFormTitle}
                rows={3}
                disabled={questionBusy}
              />
              {questionError && <Alert tone="danger">{strings.questionErrorText}</Alert>}
              <Button
                type="submit"
                variant="brand"
                size="m"
                isLoading={questionBusy}
                disabled={questionText.trim().length === 0}
                className="w-fit"
              >
                {strings.sendQuestionLabel}
              </Button>
            </form>
          </section>
        </div>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-24 lg:self-start">
          <TicketPanel
            title={strings.ticketsTitle}
            groupLabel={strings.ticketGroupLabel}
            options={ticketOptions}
            selectedId={selectedTypeId}
            onSelect={(nextId) => {
              setSelectedTypeId(nextId)
              setQuantity(1)
            }}
            quantity={quantity}
            onQuantityChange={setQuantity}
            quantityMin={1}
            quantityMax={quantityMax}
            quantityLabel={strings.quantityLabel}
            decreaseLabel={strings.decreaseLabel}
            increaseLabel={strings.increaseLabel}
            totalLabel={strings.totalLabel}
            totalText={totalText}
            purchaseLabel={strings.purchaseLabel}
            onPurchase={handlePurchase}
            purchaseDisabled={purchaseDisabled}
            purchaseBusy={purchaseStatus === 'busy'}
            disabledNote={
              isFinished ? strings.finishedNote : isSoldOut ? strings.soldOutNote : null
            }
            reserveNote={strings.reserveNote}
            soldOutLabel={strings.soldOutBadge}
          />

          {purchaseStatus === 'success' && reservationId !== null && (
            <Alert tone="success" title={strings.reservationSuccessTitle}>
              {strings.reservationSuccess(reservationId)}
            </Alert>
          )}
          {purchaseStatus === 'error' && (
            <Alert tone="danger" title={strings.errorTitle}>
              <div className="flex flex-col items-start gap-3">
                <span>{strings.purchaseErrorText}</span>
                <Button variant="secondary" size="m" onClick={handlePurchase}>
                  {strings.retryLabel}
                </Button>
              </div>
            </Alert>
          )}

          <OrganizerCard
            name={event.organization.name}
            avatarUrl={event.organization.logo_url}
            rating={event.organization.average_rating}
            ratingLabel={strings.ratingLabel}
            eventsText={
              event.organization.published_events_count != null
                ? strings.eventsCount(event.organization.published_events_count)
                : null
            }
            profileHref={organizerProfileHref}
            profileLabel={strings.organizerProfileLabel}
            followSlot={
              <FollowButton
                following={orgSubId !== null}
                isLoading={followBusy === 'organization'}
                onToggle={() => handleFollow('organization')}
                followLabel={strings.followOrganizerLabel}
                unfollowLabel={strings.unfollowOrganizerLabel}
                fullWidth
              />
            }
          />

          <FollowButton
            following={eventSubId !== null}
            isLoading={followBusy === 'event'}
            onToggle={() => handleFollow('event')}
            followLabel={strings.followEventLabel}
            unfollowLabel={strings.unfollowEventLabel}
            fullWidth
          />
        </aside>
      </div>

      <Modal
        open={reviewOpen}
        onClose={() => setReviewOpen(false)}
        title={strings.reviewModalTitle}
        closeLabel={strings.closeLabel}
      >
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium text-ink-900">{strings.reviewRatingLabel}</span>
            <RatingStars
              value={reviewRating}
              label={strings.reviewRatingLabel}
              interactive
              onChange={setReviewRating}
              optionLabel={strings.starOptionLabel}
            />
          </div>
          <Textarea
            label={strings.reviewTextLabel}
            placeholder={strings.reviewTextPlaceholder}
            value={reviewText}
            onChange={(changeEvent) => setReviewText(changeEvent.target.value)}
            rows={4}
            maxLength={1000}
            disabled={reviewBusy}
          />
          {reviewError && <Alert tone="danger">{strings.reviewErrorText}</Alert>}
          <Button
            variant="brand"
            isLoading={reviewBusy}
            disabled={reviewRating < 1 || reviewText.trim().length === 0}
            onClick={handleSubmitReview}
          >
            {strings.reviewSubmitLabel}
          </Button>
        </div>
      </Modal>
    </div>
  )
}
