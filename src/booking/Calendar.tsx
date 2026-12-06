import { useMemo } from 'react'
import { Icon } from '../components/ui'
import type { Content } from '../i18n/types'
import { addMonths, formatMonth, markOf, monthDays, weekdayLabels, type DayAvailability, type Mark } from './client'

const markSymbol: Record<Mark, string> = { available: '○', few: '△', full: '×', closed: '－' }

/**
 * 空室カレンダー（広い画面は2か月、スマホは1か月）。
 * selectable(date) が true の日だけ押せる。checkIn〜checkOut の間は色を付ける。
 */
export function Calendar({
  month,
  onMonthChange,
  minMonth,
  maxMonth,
  days,
  checkIn,
  checkOut,
  selectable,
  onSelect,
  locale,
  t,
}: {
  month: string
  onMonthChange: (month: string) => void
  minMonth: string
  maxMonth: string
  days: Record<string, DayAvailability>
  checkIn: string | null
  checkOut: string | null
  selectable: (date: string) => boolean
  onSelect: (date: string) => void
  locale: string
  t: Content['booking']
}) {
  const weekdays = useMemo(() => weekdayLabels(locale), [locale])
  const canPrev = month > minMonth
  const canNext = addMonths(month, 1) < maxMonth

  return (
    <div>
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => onMonthChange(addMonths(month, -1))}
          disabled={!canPrev}
          aria-label={t.prevMonth}
          className="inline-flex size-10 items-center justify-center rounded-sm border bg-card transition hover:bg-secondary disabled:opacity-30"
        >
          <Icon name="arrowRight" className="size-4 rotate-180" />
        </button>
        <ul className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          {(['available', 'few', 'full', 'closed'] as const).map((m) => (
            <li key={m}>
              <span className={m === 'few' ? 'text-accent' : ''}>{markSymbol[m]}</span> {t.legend[m]}
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={() => onMonthChange(addMonths(month, 1))}
          disabled={!canNext}
          aria-label={t.nextMonth}
          className="inline-flex size-10 items-center justify-center rounded-sm border bg-card transition hover:bg-secondary disabled:opacity-30"
        >
          <Icon name="arrowRight" className="size-4" />
        </button>
      </div>

      <div className="mt-4 grid gap-8 md:grid-cols-2">
        {[month, addMonths(month, 1)].map((m, i) => (
          <MonthGrid
            key={m}
            month={m}
            className={i === 1 ? 'hidden md:block' : ''}
            weekdays={weekdays}
            days={days}
            checkIn={checkIn}
            checkOut={checkOut}
            selectable={selectable}
            onSelect={onSelect}
            locale={locale}
            t={t}
          />
        ))}
      </div>
    </div>
  )
}

function MonthGrid({
  month,
  className,
  weekdays,
  days,
  checkIn,
  checkOut,
  selectable,
  onSelect,
  locale,
  t,
}: {
  month: string
  className: string
  weekdays: string[]
  days: Record<string, DayAvailability>
  checkIn: string | null
  checkOut: string | null
  selectable: (date: string) => boolean
  onSelect: (date: string) => void
  locale: string
  t: Content['booking']
}) {
  const { lead, days: dates } = monthDays(month)
  return (
    <div className={className}>
      <h3 className="text-center font-serif text-lg">{formatMonth(month, locale)}</h3>
      <div className="mt-3 grid grid-cols-7 gap-1 text-center text-xs">
        {weekdays.map((w, i) => (
          <span
            key={w}
            className={`py-1 ${i === 0 ? 'text-danger' : i === 6 ? 'text-primary' : 'text-muted-foreground'}`}
          >
            {w}
          </span>
        ))}
        {Array.from({ length: lead }, (_, i) => (
          <span key={`blank-${i}`} />
        ))}
        {dates.map((date) => {
          const mark = markOf(days[date])
          const enabled = selectable(date)
          const isEdge = date === checkIn || date === checkOut
          const inRange = checkIn !== null && checkOut !== null && date > checkIn && date < checkOut
          const label = `${date} ${t.legend[mark]}${date === checkIn ? ` ${t.checkIn}` : ''}${date === checkOut ? ` ${t.checkOut}` : ''}`
          return (
            <button
              key={date}
              type="button"
              disabled={!enabled}
              aria-pressed={isEdge}
              aria-label={label}
              onClick={() => onSelect(date)}
              className={`flex aspect-square flex-col items-center justify-center rounded-sm border text-sm transition sm:aspect-[1/0.9] ${
                isEdge
                  ? 'border-primary bg-primary font-bold text-primary-foreground'
                  : inRange
                    ? 'border-primary/30 bg-primary/10'
                    : enabled
                      ? 'border-border bg-card hover:border-primary'
                      : 'border-transparent bg-transparent text-muted-foreground/50'
              }`}
            >
              <span>{Number(date.slice(8))}</span>
              <span
                aria-hidden="true"
                className={`text-[10px] leading-none ${isEdge ? '' : mark === 'few' ? 'text-accent' : mark === 'available' ? 'text-primary' : ''}`}
              >
                {markSymbol[mark]}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
