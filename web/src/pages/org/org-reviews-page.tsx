import { useState } from 'react'
import { Star } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { Icon } from '@/components'
import { initialsOf } from '@/components/feedback/relative-time'
import { useAsyncData } from '@/hooks/use-async-data'
import { PageHeading } from '@/layouts/cabinet-layout'
import { QueueBody } from '@/pages/moderation/moderation-queue'
import { fullName } from '@/pages/moderation/moderation-utils'
import { orgFeedbackService } from '@/services'
import { cn } from '@/utils'

import { useCurrentOrganization } from './current-organization'

/** Figma Rating (515:244): five 20px stars, filled ones in accent pink. */
function Rating({ value, label }: { value: number; label: string }) {
  const rounded = Math.round(value)
  return (
    <span role="img" aria-label={label} className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Icon
          key={star}
          icon={Star}
          className={cn(
            'size-5',
            star <= rounded ? 'fill-bg-accent text-icon-accent' : 'text-border-subtle',
          )}
        />
      ))}
    </span>
  )
}

/** S4.10 «Відгуки»: read-only reviews of the organization with the average rating. */
export function OrgReviewsPage() {
  const { t, i18n } = useTranslation('moderation')
  const organization = useCurrentOrganization()
  const [page, setPage] = useState(1)

  const query = useAsyncData(
    () => orgFeedbackService.organizationReviews(organization.id, { page }),
    [organization.id, page],
  )
  // average_rating / reviews_count live only on the public profile (approved organizations).
  const summary = useAsyncData(
    () => orgFeedbackService.publicOrganization(organization.slug),
    [organization.slug, i18n.language],
  )

  const dateFormat = new Intl.DateTimeFormat(i18n.language === 'en' ? 'en-GB' : 'uk-UA', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
  const average = summary.data?.organization.average_rating
  const reviewsCount =
    summary.data?.organization.reviews_count ?? query.data?.pagination.totalCount ?? 0
  const ratingLabel = (value: number) =>
    t('org.reviews.rating', {
      value: value.toLocaleString(i18n.language, { maximumFractionDigits: 1 }),
    })

  return (
    <>
      <PageHeading eyebrow={t('org.pageEyebrow')} title={t('org.reviews.title')} />

      {typeof average === 'number' && (
        <section className="flex items-center gap-6 rounded-lg border-2 border-border-subtle bg-bg-page p-6">
          <p className="typo-h1 text-text-primary">
            {average.toLocaleString(i18n.language, {
              minimumFractionDigits: 1,
              maximumFractionDigits: 1,
            })}
          </p>
          <div className="flex flex-1 flex-col gap-1">
            <Rating value={average} label={ratingLabel(average)} />
            <p className="typo-body-s text-text-secondary">
              {t('org.reviews.summary', { count: reviewsCount })}
            </p>
          </div>
        </section>
      )}

      <QueueBody
        query={query}
        emptyTitle={t('org.reviews.emptyTitle')}
        emptyText={t('org.reviews.empty')}
        page={page}
        onPageChange={setPage}
      >
        {(rows) => (
          <div className="flex flex-col gap-4">
            {rows.map((review) => (
              <article
                key={review.id}
                className="flex flex-col gap-4 rounded-lg border-2 border-border-subtle bg-bg-page p-6"
              >
                <header className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="typo-label-m inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-bg-accent-subtle text-text-brand"
                    >
                      {initialsOf(review.author.first_name, review.author.last_name)}
                    </span>
                    <div className="flex flex-col">
                      <span className="typo-label-m text-text-primary">
                        {fullName(review.author)}
                      </span>
                      <span className="typo-caption text-text-muted">
                        {dateFormat.format(new Date(review.created_at)).replace(/ р\.$/, '')}
                      </span>
                    </div>
                  </div>
                  <Rating value={review.rating} label={ratingLabel(review.rating)} />
                </header>
                {review.text && (
                  <p className="typo-body-m break-words text-text-primary">{review.text}</p>
                )}
              </article>
            ))}
          </div>
        )}
      </QueueBody>
    </>
  )
}
