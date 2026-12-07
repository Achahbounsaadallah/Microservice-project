import { useLanguage } from '../../context/LanguageContext.jsx'
import Icon from './Icon.jsx'

export function PageLoader({ label, fullPage = false }) {
  const { t } = useLanguage()
  return (
    <div className={`state state--loading ${fullPage ? 'state--full' : ''}`} role="status">
      <span className="spinner" aria-hidden="true" />
      <span>{label || t('common.loading')}</span>
    </div>
  )
}

export function ErrorPanel({ title, message, onRetry, compact = false }) {
  const { t } = useLanguage()
  return (
    <div className={`state state--error ${compact ? 'state--compact' : ''}`} role="alert">
      <span className="state__icon" aria-hidden="true">
        <Icon name="alert" size={22} />
      </span>
      <div>
        <h2>{title || t('error.title')}</h2>
        {message && <p>{message}</p>}
      </div>
      {onRetry && (
        <button type="button" className="btn btn--secondary btn--small" onClick={onRetry}>
          <Icon name="refresh" size={17} />
          {t('common.retry')}
        </button>
      )}
    </div>
  )
}

export function EmptyPanel({ icon = 'bag', title, text, action, compact = false }) {
  return (
    <div className={`state state--empty ${compact ? 'state--compact' : ''}`}>
      <span className="state__icon state__icon--large" aria-hidden="true">
        <Icon name={icon} size={28} />
      </span>
      <div>
        <h2>{title}</h2>
        {text && <p>{text}</p>}
      </div>
      {action}
    </div>
  )
}

export function RestaurantCardSkeleton() {
  return (
    <div className="restaurant-card restaurant-card--skeleton" aria-hidden="true">
      <div className="skeleton skeleton--media" />
      <div className="restaurant-card__body">
        <div className="skeleton skeleton--line skeleton--short" />
        <div className="skeleton skeleton--line skeleton--title" />
        <div className="skeleton skeleton--line" />
        <div className="skeleton skeleton--line skeleton--medium" />
      </div>
    </div>
  )
}

export function MealCardSkeleton() {
  return (
    <div className="meal-card meal-card--skeleton" aria-hidden="true">
      <div className="skeleton skeleton--media" />
      <div className="meal-card__body">
        <div className="skeleton skeleton--line skeleton--short" />
        <div className="skeleton skeleton--line skeleton--title" />
        <div className="skeleton skeleton--line" />
      </div>
    </div>
  )
}
