import { Fragment } from 'react'
import type { ReactNode } from 'react'

import { cn } from '@/utils'

export interface QueueColumn<T> {
  key: string
  /** Header text; rendered as an Overline (uppercase). */
  label: string
  /** Fixed width in px; omit for the single flexible (FILL) column. */
  width?: number
  align?: 'left' | 'right'
  render: (row: T) => ReactNode
  /** First column style: Label/M primary. Other columns use Body/S secondary. */
  emphasis?: boolean
}

export interface QueueTableProps<T> {
  /** Accessible name of the table. */
  label: string
  columns: readonly QueueColumn<T>[]
  rows: readonly T[]
  rowKey: (row: T) => string | number
  /** Gap between columns in px (Figma TableRow uses 16). */
  columnGap?: number
  /** Details panel under a row (S5.06 expanded log entry); nothing is rendered for null. */
  renderExpanded?: (row: T) => ReactNode
  className?: string
}

/**
 * Figma TableHeader (518:728) + TableRow (518:792): a rounded cream header bar and 64px rows
 * with a FILL title column and fixed 170/110/150 columns. Built on ARIA table roles because
 * the header is a single rounded bar, which a native <table> cannot draw.
 */
export function QueueTable<T>({
  label,
  columns,
  rows,
  rowKey,
  columnGap = 16,
  renderExpanded,
  className,
}: QueueTableProps<T>) {
  const template = columns.map((column) => (column.width ? `${column.width}px` : 'minmax(0,1fr)'))
  const gridStyle = { gridTemplateColumns: template.join(' '), columnGap }

  return (
    <div role="table" aria-label={label} className={cn('flex w-full flex-col gap-2', className)}>
      <div role="rowgroup">
        <div
          role="row"
          style={gridStyle}
          className="typo-overline grid h-11 items-center rounded-md bg-bg-subtle px-4 text-text-muted uppercase"
        >
          {columns.map((column) => (
            <span
              key={column.key}
              role="columnheader"
              className={cn(column.align === 'right' && 'text-right')}
            >
              {column.label}
            </span>
          ))}
        </div>
      </div>
      <div role="rowgroup" className="flex flex-col gap-2">
        {rows.map((row) => (
          <Fragment key={rowKey(row)}>
            <div
              role="row"
              style={gridStyle}
              className="grid min-h-16 items-center rounded-md px-4 py-3 transition-colors hover:bg-bg-raised"
            >
              {columns.map((column) => (
                <div
                  key={column.key}
                  role="cell"
                  className={cn(
                    'min-w-0 break-words',
                    column.emphasis
                      ? 'typo-label-m text-text-primary'
                      : 'typo-body-s text-text-secondary',
                    column.align === 'right' && 'flex justify-end',
                  )}
                >
                  {column.render(row)}
                </div>
              ))}
            </div>
            {renderExpanded?.(row)}
          </Fragment>
        ))}
      </div>
    </div>
  )
}
