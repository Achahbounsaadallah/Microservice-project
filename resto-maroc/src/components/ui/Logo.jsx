import { Link } from 'react-router-dom'
import { useLanguage } from '../../context/LanguageContext.jsx'

export default function Logo({ compact = false, linked = true }) {
  const { t } = useLanguage()

  const content = (
    <>
      <span className="brand__mark" aria-hidden="true">
        <svg viewBox="0 0 52 60" fill="none">
          <path
            d="M4 56V27C4 13.7 13.8 4 26 4s22 9.7 22 23v29H4Z"
            fill="currentColor"
            opacity=".13"
          />
          <path
            d="M7.5 56V27.5C7.5 15.5 15.8 7 26 7s18.5 8.5 18.5 20.5V56"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <path
            d="M26 17.5 29.2 23l6.3.8-4.6 4.3 1.2 6.1-5.7-3.1-5.7 3.1 1.2-6.1-4.6-4.3 6.3-.8 3.4-5.5Z"
            fill="currentColor"
          />
          <path d="M19 42h14M23 47h6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </span>
      <span className="brand__wordmark">
        <span className="brand__name">
          Dar <em>Tabkha</em>
        </span>
        {!compact && <span className="brand__sub">دار طبخة · {t('brand.tagline')}</span>}
      </span>
    </>
  )

  if (!linked) {
    return <span className="brand brand--static">{content}</span>
  }

  return (
    <Link to="/" className="brand" aria-label={`${t('brand.name')} — ${t('nav.restaurants')}`}>
      {content}
    </Link>
  )
}
