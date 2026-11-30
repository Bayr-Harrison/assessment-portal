export function formatDate(value: string | null | undefined) {
  if (!value) return '—'
  const d = new Date(value + 'T00:00:00')
  if (Number.isNaN(d.getTime())) return value
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
}

export function formatTime(value: string | null | undefined) {
  if (!value) return ''
  return value.slice(0, 5)
}

export function pct(n: number, d: number) {
  if (!d) return '—'
  return `${Math.round((100 * n) / d)}%`
}
