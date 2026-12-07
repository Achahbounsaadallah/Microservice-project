const currencyFormatter = new Intl.NumberFormat('fr-FR', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})

export function formatPrice(value) {
  const amount = Number(value)
  if (!Number.isFinite(amount)) return '— DH'
  return `${currencyFormatter.format(amount)} DH`
}

export function formatNumber(value) {
  const amount = Number(value)
  return Number.isFinite(amount) ? currencyFormatter.format(amount) : '0'
}

export function formatDate(value, lang = 'fr') {
  if (!value) return '—'
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return '—'

  return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-MA' : 'fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

export function formatTime(value, lang = 'fr') {
  if (!value) return '—'
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return '—'

  return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-MA' : 'fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(date)
}

export function pluralize(count, singular, plural) {
  return Number(count) > 1 ? plural : singular
}

export function sanitizePhone(value) {
  return String(value || '').replace(/[^\d+\s().-]/g, '')
}

export function isValidPhone(value) {
  return /^\+?[\d\s().-]{8,20}$/.test(String(value || '').trim())
}

export function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(value || '').trim())
}

export function classNames(...values) {
  return values.flat().filter(Boolean).join(' ')
}

export function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export function getInitials(email = '') {
  const local = email.split('@')[0] || '?'
  const chunks = local.split(/[._-]/).filter(Boolean)
  if (chunks.length >= 2) {
    return `${chunks[0][0]}${chunks[1][0]}`.toUpperCase()
  }
  return local.slice(0, 2).toUpperCase()
}
