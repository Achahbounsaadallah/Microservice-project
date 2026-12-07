import { Outlet } from 'react-router-dom'
import { useLanguage } from '../../context/LanguageContext.jsx'
import Header from './Header.jsx'
import Footer from './Footer.jsx'

export default function SiteLayout() {
  const { t } = useLanguage()

  return (
    <div className="site">
      <a className="skip-link" href="#main-content">
        {t('app.skip')}
      </a>
      <Header />
      <main id="main-content" className="site-main" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
