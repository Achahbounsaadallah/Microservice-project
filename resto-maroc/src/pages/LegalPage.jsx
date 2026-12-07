import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../components/ui/Icon.jsx'
import { ArchOrnament, ZelligeBackdrop } from '../components/ui/Motifs.jsx'
import { useLanguage } from '../context/LanguageContext.jsx'

const SECTIONS = [
  {
    title: 'legal.editorTitle',
    text: 'legal.editorText',
  },
  {
    title: 'legal.hostingTitle',
    text: 'legal.hostingText',
  },
  {
    title: 'legal.dataTitle',
    text: 'legal.dataText',
  },
  {
    title: 'legal.paymentTitle',
    text: 'legal.paymentText',
  },
  {
    title: 'legal.contactTitle',
    text: 'legal.contactText',
  },
]

export default function LegalPage() {
  const { t } = useLanguage()

  useEffect(() => {
    document.title = `${t('legal.title')} — Dar Tabkha`
  }, [t])

  return (
    <section className="legal-page" aria-labelledby="legal-title">
      <ZelligeBackdrop className="legal-page__pattern" opacity={0.05} />
      <div className="shell legal-layout">
        <header className="legal-hero">
          <p className="eyebrow">
            <span className="eyebrow__line" aria-hidden="true" />
            {t('legal.eyebrow')}
          </p>
          <h1 id="legal-title" className="display-title">
            {t('legal.title')}
          </h1>
          <p className="legal-hero__intro">{t('legal.intro')}</p>
        </header>

        <div className="legal-placeholder" role="note">
          <span className="legal-placeholder__icon" aria-hidden="true">
            <Icon name="alert" size={22} />
          </span>
          <div>
            <h2>{t('legal.placeholderTitle')}</h2>
            <p>{t('legal.placeholderText')}</p>
          </div>
        </div>

        <div className="legal-grid">
          {SECTIONS.map((section, index) => (
            <article className="legal-card" key={section.title}>
              <span className="legal-card__number">{String(index + 1).padStart(2, '0')}</span>
              <h2>{t(section.title)}</h2>
              <p>{t(section.text)}</p>
            </article>
          ))}
        </div>

        <div className="legal-footer">
          <ArchOrnament className="legal-footer__arch" />
          <div>
            <span className="signature">Bssaha</span>
            <p>{t('footer.notice')}</p>
          </div>
          <Link to="/" className="btn btn--secondary">
            <Icon name="arrowLeft" size={17} />
            {t('legal.backHome')}
          </Link>
        </div>
      </div>
    </section>
  )
}
