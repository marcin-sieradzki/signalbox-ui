import type { ReactNode } from 'react'

import { cn } from '@/lib/signalbox'

export type TableProps<Row> = {
  /** Says what the rows are. It is read out, and shows nowhere. */
  label: string
  /** The columns, in order. The first names the row. `cell` draws one value, and `end` is for numbers. */
  columns: { title: string; cell: (row: Row) => ReactNode; align?: 'start' | 'end' }[]
  /** The rows, in order. */
  rows: Row[]
  /** What tells one row from another, such as its id. */
  rowKey: (row: Row) => string
  /** Classes to add. */
  className?: string
}

/** Rows that are compared by column. It scrolls sideways where there is no room. */
export function Table<Row>({ label, columns, rows, rowKey, className }: TableProps<Row>) {
  const place = (align?: 'start' | 'end') => (align === 'end' ? 'text-end' : 'text-start')
  return (
    // It may scroll, so a keyboard has to reach it.
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      className={cn(
        'w-full overflow-x-auto outline-ink focus-visible:outline-2 focus-visible:outline-offset-2',
        className,
      )}
    >
      <table className="w-full border-collapse font-text text-sm text-ink">
        <caption className="sr-only">{label}</caption>
        <thead>
          <tr>
            {columns.map(({ title, align }) => (
              <th
                key={title}
                scope="col"
                className={cn('pe-4 pb-2.5 font-medium whitespace-nowrap text-ink-quiet last:pe-0', place(align))}
              >
                {title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={rowKey(row)} className="border-t border-line">
              {columns.map(({ title, cell, align }, index) => {
                const Cell = index === 0 ? 'th' : 'td'
                return (
                  <Cell
                    key={title}
                    scope={index === 0 ? 'row' : undefined}
                    className={cn(
                      'py-3 pe-4 last:pe-0',
                      index === 0 && 'font-semibold',
                      align === 'end' && 'font-code tabular-nums',
                      place(align),
                    )}
                  >
                    {cell(row)}
                  </Cell>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
