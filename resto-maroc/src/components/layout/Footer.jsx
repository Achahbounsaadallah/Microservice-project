import { Link } from 'react-router-dom'
import { useLanguage } from '../../context/LanguageContext.jsx'
import Logo from '../ui/Logo.jsx'
import Icon from '../ui/Icon.jsx'
import { ZelligeBand } from '../ui/Motifs.jsx'

export default function Footer() {
  const { t, language, setLanguage } = useLanguage()
  const year = new Date().getFullYear()

  return (
    <footer className="site-footer">
      <ZelligeBand className="site-footer__band" />
      <div className="shell site-footer__inner">
        <div className="site-footer__brand">
          <Logo />
          <p className="site-footer__tagline">{t('footer.tagline')}</p>
          <p className="site-footer__description">{t('footer.description')}</p>
          <span className="signature">Bssaha</span>
        </div>

        <div className="site-footer__column">
          <h2>{t('footer.contact')}</h2>
          <a href="mailto:bonjour@dartabkha.ma" className="footer-link">
            <Icon name="mail" size={16} />
            {t('footer.email')}
          </a>
          <a href="tel:+212522000000" className="footer-link" dir="ltr">
            <Icon name="phone" size={16} />
            {t('footer.phone')}
          </a>
          <span className="footer-link footer-link--static">
            <Icon name="pin" size={16} />
            {t('footer.city')}
          </span>
          <p className="site-footer__help">{t('footer.help')}</p>
        </div>

        <div className="site-footer__column">
          <h2>{t('footer.links')}</h2>
          <Link to="/" className="footer-link">
            {t('nav.restaurants')}
          </Link>
          <Link to="/#notre-projet" className="footer-link">
            {t('nav.project')}
          </Link>
          <Link to="/mes-commandes" className="footer-link">
            {t('nav.orders')}
          </Link>
          <Link to="/panier" className="footer-link">
            {t('nav.cart')}
          </Link>
        </div>

        <div className="site-footer__column site-footer__column--meta">
          <h2>{t('footer.language')}</h2>
          <div className="language-switch" role="group" aria-label={t('footer.language')}>
            <button
              type="button"
              className={language === 'fr' ? 'is-active' : ''}
              aria-pressed={language === 'fr'}
              onClick={() => setLanguage('fr')}
            >
              FR
            </button>
            <button
              type="button"
              className={language === 'ar' ? 'is-active' : ''}
              aria-pressed={language === 'ar'}
              onClick={() => setLanguage('ar')}
            >
              العربية
            </button>
          </div>
          <Link to="/mentions-legales" className="footer-link">
            {t('footer.legalLink')}
          </Link>
          <span className="footer-badge">
            <Icon name="card" size={15} />
            {t('footer.notice')}
          </span>
        </div>
      </div>

      <div className="shell site-footer__bottom">
        <p>{t('footer.rights', { year })}</p>
        <div className="site-footer__credits">
          <span>{t('footer.made')}</span>
          <span aria-hidden="true">·</span>
          <span>{t('footer.photoCredits')}</span>
        </div>
      </div>
    </footer>
  )
}
