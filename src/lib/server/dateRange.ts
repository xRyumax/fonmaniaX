export type RangeKey = '7d' | '30d' | '90d'

function getStartOfDay(date: Date): Date {
  const newDate = new Date(date)
  newDate.setHours(0, 0, 0, 0)
  return newDate
}

function getEndOfDay(date: Date): Date {
  const newDate = new Date(date)
  newDate.setHours(23, 59, 59, 999)
  return newDate
}

export function parseRange(range?: string): {
  from: Date
  to: Date
  prevFrom: Date
  prevTo: Date
  key: RangeKey
} {
  const key: RangeKey = (['7d', '30d', '90d'] as const).includes(range as any)
    ? (range as RangeKey)
    : '30d'

  const days = key === '7d' ? 7 : key === '90d' ? 90 : 30

  const to = getEndOfDay(new Date())
  const from = getStartOfDay(new Date(to.getTime() - (days - 1) * 24 * 60 * 60 * 1000))

  const prevTo = getEndOfDay(new Date(from.getTime() - 1))
  const prevFrom = getStartOfDay(new Date(prevTo.getTime() - (days - 1) * 24 * 60 * 60 * 1000))

  return { from, to, prevFrom, prevTo, key }
}
