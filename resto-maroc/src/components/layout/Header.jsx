import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { useCart } from '../../context/CartContext.jsx'
import { useLanguage } from '../../context/LanguageContext.jsx'
import { getInitials } from '../../utils/format.js'
import Logo from '../ui/Logo.jsx'
import Icon from '../ui/Icon.jsx'

export default function Header() {
  const { t } = useLanguage()
  const { user, isAuthenticated, logout } = useAuth()
  const { itemCount } = useCart()
  const location = useLocation()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const accountRef = useRef(null)

  useEffect(() => {
    setMobileOpen(false)
    setAccountOpen(false)
  }, [location.pathname, location.hash])

  useEffect(() => {
    if (!accountOpen) return undefined

    const handlePointerDown = (event) => {
      if (accountRef.current && !accountRef.current.contains(event.target)) {
        setAccountOpen(false)
      }
    }
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setAccountOpen(false)
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [accountOpen])

  useEffect(() => {
    if (!mobileOpen) return undefined
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setMobileOpen(false)
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [mobileOpen])

  const closeMenus = () => {
    setMobileOpen(false)
    setAccountOpen(false)
  }

  const handleLogout = () => {
    closeMenus()
    logout({ redirect: true })
  }

  const navLinkClass = ({ isActive }) => `site-nav__link ${isActive ? 'is-active' : ''}`

  return (
    <header className="site-header">
      <div className="site-header__inner shell">
        <Logo />

        <nav className="site-nav" aria-label={t('nav.main')}>
          <NavLink to="/" end className={navLinkClass}>
            {t('nav.restaurants')}
          </NavLink>
          <Link to="/#notre-projet" className="site-nav__link">
            {t('nav.project')}
          </Link>
          <NavLink to="/mes-commandes" className={navLinkClass}>
            {t('nav.orders')}
          </NavLink>
        </nav>

        <div className="site-header__actions">
          <Link
            to="/panier"
            className="cart-link"
            aria-label={`${t('nav.cart')}${itemCount ? `, ${itemCount} ${t('common.items')}` : ''}`}
            data-cart-target
          >
            <span className="cart-link__icon">
              <Icon name="bag" size={20} />
              {itemCount > 0 && (
                <span className="cart-link__count" key={itemCount}>
                  {itemCount}
                </span>
              )}
            </span>
            <span className="cart-link__label">{t('nav.cart')}</span>
          </Link>

          {isAuthenticated ? (
            <div className="account" ref={accountRef}>
              <button
                type="button"
                className="account__trigger"
                aria-expanded={accountOpen}
                aria-haspopup="menu"
                onClick={() => setAccountOpen((open) => !open)}
              >
                <span className="account__avatar" aria-hidden="true">
                  {getInitials(user.email)}
                </span>
                <span className="account__trigger-text">{t('nav.account')}</span>
                <Icon name="chevronDown" size={15} />
              </button>
              {accountOpen && (
                <div className="account__menu" role="menu">
                  <div className="account__identity">
                    <span className="account__avatar account__avatar--small" aria-hidden="true">
                      {getInitials(user.email)}
                    </span>
                    <span>
                      <strong>{t('nav.account')}</strong>
                      <small>{user.email}</small>
                    </span>
                  </div>
                  <Link to="/mes-commandes" role="menuitem" onClick={closeMenus}>
                    <Icon name="file" size={17} />
                    {t('nav.orders')}
                  </Link>
                  <Link to="/panier" role="menuitem" onClick={closeMenus}>
                    <Icon name="bag" size={17} />
                    {t('nav.cart')}
                  </Link>
                  <button type="button" role="menuitem" onClick={handleLogout}>
                    <Icon name="logout" size={17} />
                    {t('nav.logout')}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/connexion" className="btn btn--outline btn--small header-login">
              {t('nav.login')}
            </Link>
          )}

          <button
            type="button"
            className="menu-toggle"
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileOpen ? t('nav.closeMenu') : t('nav.openMenu')}
            onClick={() => setMobileOpen((open) => !open)}
          >
            <Icon name={mobileOpen ? 'close' : 'menu'} size={22} />
          </button>
        </div>
      </div>

      <div
        className={`mobile-nav ${mobileOpen ? 'is-open' : ''}`}
        id="mobile-navigation"
      >
        <nav className="mobile-nav__inner shell" aria-label={t('nav.main')}>
          <Link to="/" onClick={closeMenus}>
            <span>01</span>
            {t('nav.restaurants')}
          </Link>
          <Link to="/#notre-projet" onClick={closeMenus}>
            <span>02</span>
            {t('nav.project')}
          </Link>
          <Link to="/mes-commandes" onClick={closeMenus}>
            <span>03</span>
            {t('nav.orders')}
          </Link>
          {!isAuthenticated && (
            <Link to="/connexion" onClick={closeMenus}>
              <span>04</span>
              {t('nav.login')}
            </Link>
          )}
          {!isAuthenticated && (
            <Link to="/inscription" onClick={closeMenus}>
              <span>05</span>
              {t('nav.register')}
            </Link>
          )}
          {isAuthenticated && (
            <button type="button" onClick={handleLogout}>
              <span>04</span>
              {t('nav.logout')}
            </button>
          )}
        </nav>
      </div>
    </header>
  )
}
