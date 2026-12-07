import { useLanguage } from '../context/LanguageContext.jsx'
import { ORDER_STEPS, isCancelled, normalizeStatus, statusIndex } from '../utils/orderStatus.js'
import Icon from './ui/Icon.jsx'

export function OrderStatusBadge({ status, className = '' }) {
  const { t } = useLanguage()
  const normalized = normalizeStatus(status)
  const key =
    normalized === 'CREATED'
      ? 'created'
      : normalized === 'PAID'
        ? 'paid'
        : normalized === 'PREPARING'
          ? 'preparing'
          : normalized === 'OUT_FOR_DELIVERY'
            ? 'out'
            : normalized === 'DELIVERED'
              ? 'delivered'
              : 'cancelled'

  return (
    <span className={`order-status order-status--${normalized.toLowerCase()} ${className}`.trim()}>
      <span className="order-status__dot" aria-hidden="true" />
      {t(`tracking.status.${key}`)}
    </span>
  )
}

export default function OrderTimeline({ status }) {
  const { t } = useLanguage()
  const normalized = normalizeStatus(status)
  const currentIndex = isCancelled(normalized) ? -1 : statusIndex(normalized)

  return (
    <ol className="order-timeline" aria-label={t('tracking.timeline')}>
      {ORDER_STEPS.map((step, index) => {
        const completed = currentIndex > -1 && index < currentIndex
        const current = index === currentIndex
        const className = completed
          ? 'is-complete'
          : current
            ? 'is-current'
            : 'is-upcoming'
        const key =
          step === 'OUT_FOR_DELIVERY'
            ? 'out'
            : step === 'PAID'
              ? 'paid'
              : step === 'PREPARING'
                ? 'preparing'
                : step === 'DELIVERED'
                  ? 'delivered'
                  : 'created'

        return (
          <li
            key={step}
            className={`order-timeline__step ${className}`}
            aria-current={current ? 'step' : undefined}
          >
            <span className="order-timeline__marker">
              {completed ? <Icon name="check" size={14} /> : String(index + 1).padStart(2, '0')}
            </span>
            <span className="order-timeline__label">{t(`tracking.status.${key}`)}</span>
            {current && <span className="order-timeline__current">{t('tracking.current')}</span>}
          </li>
        )
      })}
    </ol>
  )
}
