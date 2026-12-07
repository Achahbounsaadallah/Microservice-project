import { Link } from 'react-router-dom'
import Icon from '../components/ui/Icon.jsx'
import { ArchOrnament, ZelligeBackdrop } from '../components/ui/Motifs.jsx'
import { useLanguage } from '../context/LanguageContext.jsx'

export default function NotFoundPage() {
  const { t } = useLanguage()

  return (
    <section className="notfound-page" aria-labelledby="notfound-title">
      <ZelligeBackdrop className="notfound-page__pattern" opacity={0.08} />
      <div className="shell notfound-inner">
        <div className="notfound-visual" aria-hidden="true">
          <ArchOrnament className="notfound-visual__arch" />
          <span className="notfound-visual__code">404</span>
          <span className="notfound-visual__plate">🍽️</span>
        </div>
        <div className="notfound-copy">
          <p className="eyebrow">
            <span className="eyebrow__line" aria-hidden="true" />
            {t('notfound.eyebrow')}
          </p>
          <h1 id="notfound-title" className="display-title">
            {t('notfound.title')}
          </h1>
          <p>{t('notfound.text')}</p>
          <Link to="/" className="btn btn--primary btn--large">
            <Icon name="arrowLeft" size={18} />
            {t('notfound.cta')}
          </Link>
        </div>
      </div>
    </section>
  )
}
