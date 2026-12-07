import { Link } from 'react-router-dom'
import { useLanguage } from '../../context/LanguageContext.jsx'
import FoodImage from '../ui/FoodImage.jsx'
import Icon from '../ui/Icon.jsx'
import { ArchOrnament, ZelligeBackdrop } from '../ui/Motifs.jsx'

export default function AuthShell({ eyebrow, title, lead, children, footer, demoMode = false }) {
  const { t } = useLanguage()

  return (
    <section className="auth-page">
      <ZelligeBackdrop className="auth-page__pattern" opacity={0.06} />
      <div className="shell auth-grid">
        <div className="auth-card">
          <div className="auth-card__top">
            <Link to="/" className="auth-card__back">
              <Icon name="arrowLeft" size={16} />
              {t('auth.backHome')}
            </Link>

            {demoMode && (
              <span className="demo-chip">
                <span aria-hidden="true" />
                {t('auth.demoBadge')}
              </span>
            )}
          </div>

          <p className="eyebrow">
            <span className="eyebrow__line" aria-hidden="true" />
            {eyebrow}
          </p>
          <h1 className="auth-card__title">{title}</h1>
          <p className="auth-card__lead">{lead}</p>

          {children}

          {footer && <div className="auth-card__footer">{footer}</div>}
        </div>

        <aside className="auth-visual">
          <ArchOrnament className="auth-visual__arch-line" />
          <div className="auth-visual__frame">
            <FoodImage
              src="/images/resto-fes.jpg"
              alt={t('auth.imageAlt')}
              emoji="🫖"
              ratio="4 / 5"
              loading="lazy"
              sizes="(max-width: 900px) 100vw, 45vw"
            />
            <span className="auth-visual__glow" aria-hidden="true" />
          </div>
          <div className="auth-visual__quote">
            <span className="auth-visual__quote-mark" aria-hidden="true">
              “
            </span>
            <blockquote>{t('auth.sideTitle')}</blockquote>
            <p>{t('auth.sideText')}</p>
          </div>
          <div className="auth-visual__caption">
            <span>Dar Tabkha</span>
            <span aria-hidden="true">✦</span>
            <span>Maroc</span>
          </div>
        </aside>
      </div>
    </section>
  )
}
