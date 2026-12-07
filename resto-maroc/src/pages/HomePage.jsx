import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { getRestaurants } from '../api/restaurants.js'
import { useLanguage } from '../context/LanguageContext.jsx'
import RestaurantCard from '../components/RestaurantCard.jsx'
import FoodImage from '../components/ui/FoodImage.jsx'
import Icon from '../components/ui/Icon.jsx'
import { ArchOrnament, ZelligeBackdrop, ZelligeBand } from '../components/ui/Motifs.jsx'
import {
  ErrorPanel,
  RestaurantCardSkeleton,
} from '../components/ui/States.jsx'

const TRUST_ITEMS = [
  { key: 'home.trust1', icon: 'shield' },
  { key: 'home.trust2', icon: 'flame' },
  { key: 'home.trust3', icon: 'file' },
  { key: 'home.trust4', icon: 'lock' },
  { key: 'home.trust5', icon: 'lock' },
]

function normalizeForSearch(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

export default function HomePage() {
  const { t, language } = useLanguage()
  const [restaurants, setRestaurants] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [query, setQuery] = useState('')
  const [city, setCity] = useState('all')

  const loadRestaurants = useCallback(async (signal) => {
    setLoading(true)
    setError(null)
    try {
      const data = await getRestaurants({ signal })
      setRestaurants(data)
    } catch (requestError) {
      if (requestError?.name !== 'AbortError') setError(requestError)
    } finally {
      if (!signal?.aborted) setLoading(false)
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    loadRestaurants(controller.signal)
    return () => controller.abort()
  }, [loadRestaurants])

  const cities = useMemo(() => {
    const unique = new Set()
    restaurants.forEach((restaurant) => {
      if (restaurant.city) unique.add(restaurant.city)
    })
    return [...unique]
  }, [restaurants])

  const filteredRestaurants = useMemo(() => {
    const needle = normalizeForSearch(query)
    return restaurants.filter((restaurant) => {
      const matchesQuery =
        !needle ||
        normalizeForSearch(restaurant.name).includes(needle) ||
        normalizeForSearch(restaurant.nameAr).includes(needle)
      const matchesCity = city === 'all' || restaurant.city === city
      return matchesQuery && matchesCity
    })
  }, [restaurants, query, city])

  const featuredId = useMemo(
    () => filteredRestaurants.find((restaurant) => restaurant.open)?.id,
    [filteredRestaurants],
  )

  const cityLabel = (value) => {
    if (value === 'all') return t('home.allCities')
    const match = restaurants.find((restaurant) => restaurant.city === value)
    return language === 'ar' && match?.cityAr ? match.cityAr : value
  }

  const openRestaurantCount = restaurants.filter((restaurant) => restaurant.open).length
  const resultLabel =
    filteredRestaurants.length > 1
      ? t('home.resultsPlural', { count: filteredRestaurants.length })
      : t('home.results', { count: filteredRestaurants.length })

  const resetFilters = () => {
    setQuery('')
    setCity('all')
  }

  return (
    <>
      <section className="home-hero" aria-labelledby="home-hero-title">
        <ZelligeBackdrop className="home-hero__pattern" opacity={0.07} />
        <div className="home-hero__wash" aria-hidden="true" />
        <div className="shell home-hero__inner">
          <div className="home-hero__copy">
            <p className="eyebrow reveal" style={{ '--delay': '40ms' }}>
              <span className="eyebrow__line" aria-hidden="true" />
              {t('home.eyebrow')}
            </p>
            <h1 id="home-hero-title" className="home-hero__title reveal" style={{ '--delay': '120ms' }}>
              <span>{t('home.titleTop')}</span>
              <em>{t('home.titleAccent')}</em>
            </h1>
            <p className="home-hero__lead reveal" style={{ '--delay': '220ms' }}>
              {t('home.lead')}
            </p>
            <div className="home-hero__actions reveal" style={{ '--delay': '320ms' }}>
              <a className="btn btn--primary" href="#restaurants">
                {t('home.cta')}
                <span className="btn__icon" aria-hidden="true">
                  <Icon name="arrowRight" size={18} />
                </span>
              </a>
              <a className="btn btn--link" href="#notre-projet">
                {t('home.ctaSecondary')}
                <Icon name="arrowUpRight" size={17} />
              </a>
            </div>
            <div className="home-hero__proof reveal" style={{ '--delay': '400ms' }}>
              <div className="proof-stats">
                <div>
                  <strong>{loading ? '—' : String(openRestaurantCount).padStart(2, '0')}</strong>
                  <span>{t('home.statHouses')}</span>
                </div>
                <div>
                  <strong>{loading ? '—' : String(cities.length).padStart(2, '0')}</strong>
                  <span>{t('home.statCities')}</span>
                </div>
                <div>
                  <strong>{t('home.statTimeValue')}</strong>
                  <span>{t('home.statTime')}</span>
                </div>
              </div>
              <span className="home-hero__proof-note">
                <span className="live-dot" aria-hidden="true" />
                {t('home.heroProof')}
              </span>
            </div>
          </div>

          <div className="home-hero__visual reveal" style={{ '--delay': '250ms' }}>
            <ArchOrnament className="home-hero__arch-line" />
            <div className="home-hero__arch">
              <FoodImage
                src="/images/tagine.jpg"
                alt={t('home.dishName')}
                emoji="🍲"
                ratio="4 / 5"
                loading="eager"
                fetchPriority="high"
                sizes="(max-width: 900px) 90vw, 520px"
                className="home-hero__arch-image"
              />
              <span className="home-hero__arch-label">{t('home.archBadge')}</span>
            </div>

            <div className="home-hero__stamp" aria-hidden="true">
              <span className="home-hero__stamp-star">✦</span>
              <span>{t('home.stamp')}</span>
            </div>

            <div className="dish-ticket">
              <div className="dish-ticket__head">
                <span className="eyebrow eyebrow--small">{t('home.dishEyebrow')}</span>
                <span className="dish-ticket__time">
                  <Icon name="clock" size={14} />
                  {t('home.dishTime')}
                </span>
              </div>
              <strong>{t('home.dishName')}</strong>
              <span className="dish-ticket__meta">{t('home.dishMeta')}</span>
              <div className="dish-ticket__bottom">
                <span>78 DH</span>
                <Link to="/restaurants/1" className="dish-ticket__link">
                  {t('card.viewMenu')}
                  <Icon name="arrowUpRight" size={16} />
                </Link>
              </div>
            </div>

            <span className="home-hero__caption">{t('home.archCaption')}</span>
          </div>
        </div>

        <div className="shell home-hero__footerline">
          <span>{t('home.scrollNote')}</span>
          <span className="home-hero__scroll" aria-hidden="true">
            <span />
          </span>
          <span className="signature">Bssaha</span>
        </div>
      </section>

      <section className="section project-section" id="notre-projet" aria-labelledby="project-title">
        <div className="shell">
          <div className="section-heading section-heading--split">
            <div>
              <p className="eyebrow">
                <span className="eyebrow__line" aria-hidden="true" />
                {t('home.projectEyebrow')}
              </p>
              <h2 id="project-title" className="display-title">
                {t('home.projectTitle')}
              </h2>
            </div>
            <p className="section-heading__lead">{t('home.projectLead')}</p>
          </div>

          <div className="project-grid">
            <article className="project-card project-card--terracotta">
              <span className="project-card__number">01</span>
              <span className="project-card__icon" aria-hidden="true">
                <Icon name="layout" size={22} />
              </span>
              <h3>{t('home.project1.title')}</h3>
              <p>{t('home.project1.text')}</p>
            </article>
            <article className="project-card project-card--cream">
              <span className="project-card__number">02</span>
              <span className="project-card__icon" aria-hidden="true">
                <Icon name="flame" size={22} />
              </span>
              <h3>{t('home.project2.title')}</h3>
              <p>{t('home.project2.text')}</p>
            </article>
            <article className="project-card project-card--majorelle">
              <span className="project-card__number">03</span>
              <span className="project-card__icon" aria-hidden="true">
                <Icon name="route" size={22} />
              </span>
              <h3>{t('home.project3.title')}</h3>
              <p>{t('home.project3.text')}</p>
            </article>
            <article className="project-card project-card--olive">
              <span className="project-card__number">04</span>
              <span className="project-card__icon" aria-hidden="true">
                <Icon name="card" size={22} />
              </span>
              <h3>{t('home.project4.title')}</h3>
              <p>{t('home.project4.text')}</p>
              <span className="project-card__tag">{t('cart.paymentSimulated')}</span>
            </article>
          </div>

          <div className="under-the-hood">
            <div className="under-the-hood__label">
              <span className="under-the-hood__dot" aria-hidden="true" />
              {t('home.underHoodLabel')}
            </div>
            <p>{t('home.underHood')}</p>
            <span className="under-the-hood__stack" aria-label="API Gateway, Eureka, JWT">
              Gateway <span>·</span> Eureka <span>·</span> JWT
            </span>
          </div>
        </div>
        <ZelligeBand className="project-section__band" />
      </section>

      <section className="section restaurants-section" id="restaurants" aria-labelledby="restaurants-title">
        <div className="shell">
          <div className="section-heading section-heading--split restaurants-heading">
            <div>
              <p className="eyebrow">
                <span className="eyebrow__line" aria-hidden="true" />
                {t('home.restaurantsEyebrow')}
              </p>
              <h2 id="restaurants-title" className="display-title">
                {t('home.restaurantsTitle')}
              </h2>
            </div>
            <div className="restaurants-heading__aside">
              <p className="section-heading__lead">{t('home.restaurantsLead')}</p>
              <span className="restaurants-heading__hint">
                <Icon name="alert" size={15} />
                {t('home.resultsHint')}
              </span>
            </div>
          </div>

          <div className="restaurant-filters">
            <div className="search-field">
              <label htmlFor="restaurant-search" className="sr-only">
                {t('home.searchLabel')}
              </label>
              <Icon name="search" size={19} className="search-field__icon" />
              <input
                id="restaurant-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t('home.searchPlaceholder')}
                className="search-field__input"
                autoComplete="off"
              />
              {query && (
                <button
                  type="button"
                  className="search-field__clear"
                  onClick={() => setQuery('')}
                  aria-label={t('common.close')}
                >
                  <Icon name="close" size={16} />
                </button>
              )}
            </div>

            <div className="city-filter" role="group" aria-label={t('home.cityFilter')}>
              <button
                type="button"
                className={`city-filter__chip ${city === 'all' ? 'is-active' : ''}`}
                aria-pressed={city === 'all'}
                onClick={() => setCity('all')}
              >
                {t('home.allCities')}
              </button>
              {cities.map((cityName) => (
                <button
                  type="button"
                  key={cityName}
                  className={`city-filter__chip ${city === cityName ? 'is-active' : ''}`}
                  aria-pressed={city === cityName}
                  onClick={() => setCity(cityName)}
                >
                  {cityLabel(cityName)}
                </button>
              ))}
            </div>
          </div>

          <div className="restaurants-meta">
            <p>{loading ? t('home.loadingRestaurants') : resultLabel}</p>
            <span aria-hidden="true" className="restaurants-meta__line" />
          </div>

          {error ? (
            <ErrorPanel
              message={
                error.status === 0
                  ? t('error.network')
                  : error.message || t('error.loadRestaurants')
              }
              onRetry={() => loadRestaurants()}
            />
          ) : loading ? (
            <div className="restaurants-grid" aria-busy="true">
              <RestaurantCardSkeleton />
              <RestaurantCardSkeleton />
              <RestaurantCardSkeleton />
            </div>
          ) : filteredRestaurants.length === 0 ? (
            <div className="restaurants-empty">
              <span className="restaurants-empty__icon" aria-hidden="true">
                <Icon name="search" size={26} />
              </span>
              <h3>{t('home.noResultsTitle')}</h3>
              <p>{t('home.noResultsText')}</p>
              <button type="button" className="btn btn--secondary" onClick={resetFilters}>
                {t('home.resetFilters')}
              </button>
            </div>
          ) : (
            <div className="restaurants-grid">
              {filteredRestaurants.map((restaurant, index) => (
                <RestaurantCard
                  key={restaurant.id}
                  restaurant={restaurant}
                  featured={restaurant.id === featuredId}
                  index={index}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section trust-section" aria-labelledby="trust-title">
        <div className="shell">
          <div className="trust-panel">
            <ArchOrnament className="trust-panel__arch" />
            <div className="trust-panel__head">
              <div>
                <p className="eyebrow">
                  <span className="eyebrow__line" aria-hidden="true" />
                  {t('home.trustEyebrow')}
                </p>
                <h2 id="trust-title" className="display-title display-title--small">
                  {t('home.trustTitle')}
                </h2>
              </div>
              <p>{t('home.trustLead')}</p>
            </div>

            <div className="trust-badges">
              {TRUST_ITEMS.map((item, index) => (
                <div className="trust-badge" key={item.key}>
                  <span className="trust-badge__index">{String(index + 1).padStart(2, '0')}</span>
                  <span className="trust-badge__icon" aria-hidden="true">
                    <Icon name={item.icon} size={21} />
                  </span>
                  <strong>{t(item.key)}</strong>
                  <span className="trust-badge__placeholder">
                    <span aria-hidden="true">+</span>
                    {t('home.trustDocument')}
                  </span>
                </div>
              ))}
            </div>

            <div className="trust-panel__footer">
              <p>
                <Icon name="alert" size={16} />
                {t('home.trustNote')}
              </p>
              <span>{t('home.trustFooter')}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="home-cta" aria-labelledby="home-cta-title">
        <ZelligeBackdrop className="home-cta__pattern" opacity={0.11} />
        <div className="shell home-cta__inner">
          <div>
            <p className="eyebrow eyebrow--light">
              <span className="eyebrow__line" aria-hidden="true" />
              Dar Tabkha · Bssaha
            </p>
            <h2 id="home-cta-title">{t('home.ctaTitle')}</h2>
            <p>{t('home.ctaText')}</p>
          </div>
          <a href="#restaurants" className="btn btn--cream">
            {t('home.ctaButton')}
            <span className="btn__icon" aria-hidden="true">
              <Icon name="arrowRight" size={18} />
            </span>
          </a>
        </div>
      </section>
    </>
  )
}
