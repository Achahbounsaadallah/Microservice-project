import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getMeals, getRestaurant } from '../api/restaurants.js'
import { useCart } from '../context/CartContext.jsx'
import { useLanguage } from '../context/LanguageContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { ConfirmDialog } from '../components/ui/Modal.jsx'
import FoodImage from '../components/ui/FoodImage.jsx'
import Icon from '../components/ui/Icon.jsx'
import { ZelligeBackdrop, ArchOrnament, ZelligeBand } from '../components/ui/Motifs.jsx'
import { EmptyPanel, ErrorPanel, MealCardSkeleton, PageLoader } from '../components/ui/States.jsx'
import { getEmojiForMeal, getThemeForMeal, isTransparentPng } from '../utils/presentation.js'
import { formatPrice } from '../utils/format.js'

const DEFAULT_THEME = {
  bg: '#E8C57E',
  soft: '#FAF1DD',
  deep: '#AD781C',
  ink: '#2C2008',
  accent: '#74500C',
  plate: '#FDF8EE',
}

function dishName(meal, language) {
  if (!meal) return ''
  return language === 'ar' && meal.nameAr ? meal.nameAr : meal.name
}

function restaurantName(restaurant, language) {
  if (!restaurant) return ''
  return language === 'ar' && restaurant.nameAr ? restaurant.nameAr : restaurant.name
}

export default function RestaurantPage() {
  const { restaurantId } = useParams()
  const { t, language, isRtl } = useLanguage()
  const { cart, addItem, startNewCart } = useCart()
  const { addToast } = useToast()

  const [restaurant, setRestaurant] = useState(null)
  const [meals, setMeals] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [direction, setDirection] = useState(1)
  const [view, setView] = useState('selector')
  const [conflictMeal, setConflictMeal] = useState(null)

  const visualRef = useRef(null)
  const plateRef = useRef(null)
  const touchStartRef = useRef(null)
  const wheelLockRef = useRef(0)
  const conflictSourceRef = useRef(null)

  const loadMenu = useCallback(
    async (signal) => {
      setLoading(true)
      setError(null)
      try {
        const [restaurantData, mealData] = await Promise.all([
          getRestaurant(restaurantId, { signal }),
          getMeals(restaurantId, { signal }),
        ])
        if (signal?.aborted) return
        setRestaurant(restaurantData)
        setMeals(mealData)
        setSelectedIndex(0)
      } catch (requestError) {
        if (requestError?.name !== 'AbortError' && !signal?.aborted) {
          setError(requestError)
        }
      } finally {
        if (!signal?.aborted) setLoading(false)
      }
    },
    [restaurantId],
  )

  useEffect(() => {
    const controller = new AbortController()
    loadMenu(controller.signal)
    return () => controller.abort()
  }, [loadMenu])

  useEffect(() => {
    const previousTitle = document.title
    const name = restaurantName(restaurant, language)
    document.title = name ? `${name} — Dar Tabkha` : 'Dar Tabkha — La table marocaine'
    return () => {
      document.title = previousTitle
    }
  }, [restaurant, language])

  const meal = meals[selectedIndex] || null
  const theme = meal ? getThemeForMeal(meal) : DEFAULT_THEME
  const name = dishName(meal, language)
  const restaurantLabel = restaurantName(restaurant, language)

  const themeStyle = {
    '--meal-bg': theme.bg,
    '--meal-soft': theme.soft,
    '--meal-deep': theme.deep,
    '--meal-ink': theme.ink,
    '--meal-accent': theme.accent,
    '--meal-plate': theme.plate,
  }

  useEffect(() => {
    const meta = document.querySelector('meta[name="theme-color"]')
    const previous = meta?.getAttribute('content')
    if (meta && meal) meta.setAttribute('content', theme.bg)
    return () => {
      if (meta && previous) meta.setAttribute('content', previous)
    }
  }, [meal, theme.bg])

  useEffect(() => {
    if (!meals.length) {
      setSelectedIndex(0)
      return
    }
    if (selectedIndex > meals.length - 1) setSelectedIndex(meals.length - 1)
  }, [meals, selectedIndex])

  const goBy = useCallback(
    (delta) => {
      if (meals.length < 2) return
      setSelectedIndex((current) => {
        const next = (current + delta + meals.length) % meals.length
        setDirection(delta >= 0 ? 1 : -1)
        return next
      })
    },
    [meals.length],
  )

  const goTo = useCallback(
    (index) => {
      if (!meals.length) return
      const next = ((index % meals.length) + meals.length) % meals.length
      if (next === selectedIndex) return
      setDirection(next > selectedIndex ? 1 : -1)
      setSelectedIndex(next)
    },
    [meals.length, selectedIndex],
  )

  // Molette : uniquement sur le visuel central pour ne pas bloquer le scroll
  // de la page ailleurs. Un cran = un plat, avec un court verrou.
  useEffect(() => {
    const element = visualRef.current
    if (!element || view !== 'selector' || meals.length < 2) return undefined

    const onWheel = (event) => {
      if (event.ctrlKey) return
      const delta = Math.abs(event.deltaY) > Math.abs(event.deltaX) ? event.deltaY : event.deltaX
      if (Math.abs(delta) < 8) return
      event.preventDefault()
      const now = performance.now()
      if (now - wheelLockRef.current < 480) return
      wheelLockRef.current = now
      setSelectedIndex((current) => {
        const step = delta > 0 ? 1 : -1
        setDirection(step)
        return (current + step + meals.length) % meals.length
      })
    }

    element.addEventListener('wheel', onWheel, { passive: false })
    return () => element.removeEventListener('wheel', onWheel)
  }, [view, meals.length])

  const onVisualKeyDown = (event) => {
    if (event.key === 'Home') {
      event.preventDefault()
      goTo(0)
      return
    }
    if (event.key === 'End') {
      event.preventDefault()
      goTo(meals.length - 1)
      return
    }
    const nextKey = isRtl ? 'ArrowLeft' : 'ArrowRight'
    const previousKey = isRtl ? 'ArrowRight' : 'ArrowLeft'
    if (event.key === nextKey) {
      event.preventDefault()
      goBy(1)
    }
    if (event.key === previousKey) {
      event.preventDefault()
      goBy(-1)
    }
  }

  const onTouchStart = (event) => {
    const touch = event.touches[0]
    touchStartRef.current = { x: touch.clientX, y: touch.clientY }
  }

  const onTouchEnd = (event) => {
    if (!touchStartRef.current) return
    const touch = event.changedTouches[0]
    const dx = touch.clientX - touchStartRef.current.x
    const dy = touch.clientY - touchStartRef.current.y
    touchStartRef.current = null
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) {
      goBy(dx < 0 ? 1 : -1)
    }
  }

  const flyToCart = useCallback((chosenMeal, sourceElement) => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const target = document.querySelector('[data-cart-target]')
    if (reducedMotion || !target || !sourceElement) return

    const sourceRect = sourceElement.getBoundingClientRect()
    const targetRect = target.getBoundingClientRect()
    const size = Math.min(sourceRect.width, sourceRect.height, 150)
    const startX = sourceRect.left + sourceRect.width / 2 - size / 2
    const startY = sourceRect.top + sourceRect.height / 2 - size / 2
    const targetX = targetRect.left + targetRect.width / 2 - size / 2
    const targetY = targetRect.top + targetRect.height / 2 - size / 2

    const bubble = document.createElement('div')
    bubble.className = 'flying-meal'
    bubble.setAttribute('aria-hidden', 'true')
    bubble.style.left = `${startX}px`
    bubble.style.top = `${startY}px`
    bubble.style.width = `${size}px`
    bubble.style.height = `${size}px`

    if (chosenMeal.imageUrl) {
      bubble.style.backgroundImage = `url("${chosenMeal.imageUrl.replace(/"/g, '%22')}")`
    } else {
      bubble.textContent = getEmojiForMeal(chosenMeal)
    }

    document.body.appendChild(bubble)
    const animation = bubble.animate(
      [
        { transform: 'translate(0, 0) scale(1)', opacity: 1, offset: 0 },
        {
          transform: `translate(${(targetX - startX) * 0.62}px, ${
            (targetY - startY) * 0.36 - 70
          }px) scale(.62)`,
          opacity: 0.9,
          offset: 0.55,
        },
        {
          transform: `translate(${targetX - startX}px, ${targetY - startY}px) scale(.16)`,
          opacity: 0.1,
          offset: 1,
        },
      ],
      { duration: 760, easing: 'cubic-bezier(.2,.8,.2,1)' },
    )
    const cleanup = () => bubble.remove()
    animation.onfinish = cleanup
    window.setTimeout(cleanup, 1100)
  }, [])

  const performAdd = (chosenMeal, sourceElement) => {
    try {
      addItem(chosenMeal, restaurant, 1)
      flyToCart(chosenMeal, sourceElement)
      addToast(
        t('menu.addedToast', { name: dishName(chosenMeal, language) }),
        'success',
      )
    } catch (addError) {
      if (addError?.code === 'CART_RESTAURANT_CONFLICT') {
        conflictSourceRef.current = sourceElement
        setConflictMeal(chosenMeal)
      } else {
        addToast(addError.message || t('error.generic'), 'error')
      }
    }
  }

  const requestAdd = (chosenMeal, sourceElement) => {
    if (!restaurant?.open) {
      addToast(t('cart.restaurantClosed'), 'info')
      return
    }
    if (!chosenMeal.available) {
      addToast(t('menu.unavailableToast'), 'info')
      return
    }

    if (
      cart.restaurant &&
      String(cart.restaurant.id) !== String(restaurant.id) &&
      cart.items.length > 0
    ) {
      conflictSourceRef.current = sourceElement
      setConflictMeal(chosenMeal)
      return
    }

    performAdd(chosenMeal, sourceElement)
  }

  const confirmReplaceCart = () => {
    if (!conflictMeal) return
    startNewCart(conflictMeal, restaurant, 1)
    addToast(
      t('menu.addedToast', { name: dishName(conflictMeal, language) }),
      'success',
    )
    const source = conflictSourceRef.current
    setConflictMeal(null)
    if (source) flyToCart(conflictMeal, source)
  }

  const selectFromGrid = (index) => {
    setSelectedIndex(index)
    setView('selector')
    window.setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      visualRef.current?.focus({ preventScroll: true })
    }, 60)
  }

  if (loading) {
    return (
      <div className="menu-page menu-page--state">
        <PageLoader label={t('common.loading')} fullPage />
      </div>
    )
  }

  if (error || !restaurant) {
    const notFound = error?.status === 404
    return (
      <div className="menu-page menu-page--state">
        <div className="shell menu-error">
          <ErrorPanel
            title={notFound ? t('menu.notFoundTitle') : t('error.loadMenu')}
            message={
              notFound
                ? t('menu.notFoundText')
                : error?.status === 0
                  ? t('error.network')
                  : error?.message || t('error.generic')
            }
            onRetry={() => loadMenu()}
          />
          <Link to="/" className="btn btn--link">
            <Icon name="arrowLeft" size={17} />
            {t('menu.back')}
          </Link>
        </div>
      </div>
    )
  }

  const currentCartName =
    language === 'ar' && cart.restaurant?.nameAr ? cart.restaurant.nameAr : cart.restaurant?.name

  return (
    <div className="menu-page" style={themeStyle}>
      <div className="shell menu-toolbar">
        <Link to="/" className="btn btn--link menu-toolbar__back">
          <Icon name="arrowLeft" size={17} />
          {t('menu.back')}
        </Link>

        <div className="menu-toolbar__center">
          <span className={`status-pill ${restaurant.open ? 'is-open' : 'is-closed'}`}>
            <span className="status-pill__dot" aria-hidden="true" />
            {restaurant.open ? t('menu.openNote') : t('menu.closedNote')}
          </span>
        </div>

        <div className="view-switch" role="group" aria-label={`${t('menu.viewSelector')} / ${t('menu.viewGrid')}`}>
          <button
            type="button"
            className={view === 'selector' ? 'is-active' : ''}
            aria-pressed={view === 'selector'}
            onClick={() => setView('selector')}
          >
            <Icon name="layout" size={17} />
            <span>{t('menu.viewSelector')}</span>
          </button>
          <button
            type="button"
            className={view === 'grid' ? 'is-active' : ''}
            aria-pressed={view === 'grid'}
            onClick={() => setView('grid')}
          >
            <Icon name="grid" size={17} />
            <span>{t('menu.viewGrid')}</span>
          </button>
        </div>
      </div>

      {view === 'selector' ? (
        <>
          <section
            className="menu-stage"
            aria-label={t('menu.heroAria', { restaurant: restaurantLabel })}
          >
            <ZelligeBackdrop className="menu-stage__pattern" opacity={0.08} />
            <ArchOrnament className="menu-stage__arch" />

            {meal ? (
              <div className="shell menu-stage__inner">
                <div
                  className={`menu-stage__details is-${direction > 0 ? 'next' : 'previous'}`}
                  key={`details-${meal.id}`}
                >
                  <div className="menu-stage__kicker">
                    <span className="menu-stage__number">
                      {String(selectedIndex + 1).padStart(2, '0')} /{' '}
                      {String(meals.length).padStart(2, '0')}
                    </span>
                    <span className="menu-stage__category">{meal.category}</span>
                  </div>
                  <h1 className="menu-stage__title">{name}</h1>
                  <p className="menu-stage__description">{meal.description}</p>
                  <div className="menu-stage__price">{formatPrice(meal.price)}</div>
                  <div className="menu-stage__actions">
                    <button
                      type="button"
                      className="btn btn--primary btn--large"
                      onClick={(event) =>
                        requestAdd(
                          meal,
                          event.currentTarget
                            .closest('.menu-stage')
                            ?.querySelector('.menu-plate .food-image') || plateRef.current,
                        )
                      }
                      disabled={!meal.available || !restaurant.open}
                    >
                      <Icon name={meal.available ? 'bag' : 'alert'} size={19} />
                      {!restaurant.open
                        ? t('cart.restaurantClosed')
                        : meal.available
                          ? t('menu.add')
                          : t('menu.unavailable')}
                      {meal.available && restaurant.open && (
                        <span className="btn__price">{formatPrice(meal.price)}</span>
                      )}
                    </button>
                    <button
                      type="button"
                      className="btn btn--outline btn--large"
                      onClick={() => setView('grid')}
                    >
                      <Icon name="grid" size={18} />
                      {t('menu.viewGrid')}
                    </button>
                  </div>
                  <div className="menu-stage__hint">
                    <Icon name="refresh" size={15} />
                    {t('menu.hint')}
                  </div>
                </div>

                <div
                  className="menu-stage__visual"
                  ref={visualRef}
                  tabIndex={0}
                  role="group"
                  aria-label={t('menu.selectorLabel')}
                  aria-roledescription={t('menu.heroAria', { restaurant: restaurantLabel })}
                  onKeyDown={onVisualKeyDown}
                  onTouchStart={onTouchStart}
                  onTouchEnd={onTouchEnd}
                >
                  <div className="menu-stage__ghost" aria-hidden="true" key={`ghost-${meal.id}`}>
                    {name.split(' ').map((word, index) => (
                      <span key={`${word}-${index}`}>{word}</span>
                    ))}
                  </div>
                  <div className="menu-stage__orbit" aria-hidden="true" />
                  <div
                    className={`menu-stage__plate-wrap is-${
                      direction > 0 ? 'next' : 'previous'
                    }`}
                    key={`plate-${meal.id}`}
                    ref={plateRef}
                  >
                    <div
                      className={`menu-plate ${
                        isTransparentPng(meal.imageUrl) ? 'menu-plate--transparent' : ''
                      } ${meal.available ? '' : 'menu-plate--unavailable'}`}
                    >
                      <FoodImage
                        src={meal.imageUrl}
                        alt={t('menu.imageAlt', { name, restaurant: restaurantLabel })}
                        emoji={meal.emoji}
                        ratio="1 / 1"
                        loading="eager"
                        fetchPriority="high"
                        sizes="(max-width: 900px) 86vw, 520px"
                        className="menu-plate__image"
                        transparent={isTransparentPng(meal.imageUrl)}
                      />
                    </div>
                    <span className="menu-stage__plate-caption">{meal.category}</span>
                  </div>
                  <div className="menu-stage__swipe-hint" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                  </div>
                </div>

                <p className="sr-only" aria-live="polite">
                  {t('menu.counter', {
                    current: selectedIndex + 1,
                    total: meals.length,
                  })}{' '}
                  — {name}
                </p>
              </div>
            ) : (
              <div className="shell menu-empty">
                <EmptyPanel
                  icon="bag"
                  title={t('menu.empty')}
                  text={t('menu.notFoundText')}
                  action={
                    <Link to="/" className="btn btn--secondary">
                      {t('menu.back')}
                    </Link>
                  }
                />
              </div>
            )}

            {meals.length > 0 && (
              <div className="shell menu-selector" aria-label={t('menu.selectorLabel')}>
                <button
                  type="button"
                  className="menu-selector__arrow"
                  onClick={() => goBy(-1)}
                  aria-label={t('menu.previous')}
                >
                  <Icon name="chevronLeft" size={20} />
                </button>
                <div className="meal-thumbs" role="group" aria-label={t('menu.selectorLabel')}>
                  {meals.map((thumbnailMeal, index) => {
                    const thumbName = dishName(thumbnailMeal, language)
                    return (
                      <button
                        key={thumbnailMeal.id}
                        type="button"
                        className={`meal-thumb ${index === selectedIndex ? 'is-selected' : ''} ${
                          thumbnailMeal.available ? '' : 'is-unavailable'
                        }`}
                        onClick={() => goTo(index)}
                        aria-label={t('menu.choose', { name: thumbName })}
                        aria-pressed={index === selectedIndex}
                        title={thumbName}
                      >
                        <span className="meal-thumb__ring">
                          <FoodImage
                            src={thumbnailMeal.imageUrl}
                            alt=""
                            emoji={thumbnailMeal.emoji}
                            ratio="1 / 1"
                            loading="eager"
                            sizes="80px"
                            className="meal-thumb__image"
                          />
                        </span>
                        <span className="meal-thumb__name">{thumbName}</span>
                      </button>
                    )
                  })}
                </div>
                <button
                  type="button"
                  className="menu-selector__arrow"
                  onClick={() => goBy(1)}
                  aria-label={t('menu.next')}
                >
                  <Icon name="chevronRight" size={20} />
                </button>
              </div>
            )}
          </section>

          <section className="menu-info-section" aria-labelledby="house-info-title">
            <div className="shell menu-info">
              <div className="menu-info__intro">
                <p className="eyebrow eyebrow--small">{t('menu.about')}</p>
                <h2 id="house-info-title">{restaurantLabel}</h2>
                <p>
                  {language === 'ar' && restaurant.taglineAr
                    ? restaurant.taglineAr
                    : restaurant.tagline}
                </p>
                <ZelligeBand className="menu-info__band" />
              </div>
              <dl className="menu-info__facts">
                <div>
                  <dt>
                    <Icon name="pin" size={16} />
                    {t('menu.address')}
                  </dt>
                  <dd>
                    {language === 'ar' && restaurant.addressAr
                      ? restaurant.addressAr
                      : restaurant.address}
                  </dd>
                </div>
                <div>
                  <dt>
                    <Icon name="phone" size={16} />
                    {t('menu.phone')}
                  </dt>
                  <dd dir="ltr">{restaurant.phone}</dd>
                </div>
                <div>
                  <dt>
                    <Icon name="clock" size={16} />
                    {t('menu.service')}
                  </dt>
                  <dd>{t('menu.serviceValue')}</dd>
                </div>
                <div>
                  <dt>
                    <Icon name="moto" size={16} />
                    {t('menu.delivery')}
                  </dt>
                  <dd>{restaurant.deliveryTime}</dd>
                </div>
              </dl>
            </div>
          </section>
        </>
      ) : (
        <>
          <section className="menu-grid-view" aria-labelledby="menu-grid-title">
            <div className="shell">
              <div className="menu-grid-heading">
                <div>
                  <Link to="/" className="menu-grid-heading__house">
                    {restaurantLabel}
                    <Icon name="arrowUpRight" size={15} />
                  </Link>
                  <h1 id="menu-grid-title" className="display-title">
                    {t('menu.sectionTitle')}
                  </h1>
                </div>
                <p>{t('menu.sectionLead')}</p>
              </div>

              {meals.length === 0 ? (
                <EmptyPanel
                  icon="bag"
                  title={t('menu.empty')}
                  action={
                    <Link to="/" className="btn btn--secondary">
                      {t('menu.back')}
                    </Link>
                  }
                />
              ) : (
                <div className="menu-grid">
                  {meals.map((gridMeal, index) => {
                    const gridName = dishName(gridMeal, language)
                    return (
                      <article
                        key={gridMeal.id}
                        className={`menu-card ${gridMeal.available ? '' : 'is-unavailable'}`}
                      >
                        <div className="menu-card__media">
                          <FoodImage
                            src={gridMeal.imageUrl}
                            alt={t('menu.imageAlt', { name: gridName, restaurant: restaurantLabel })}
                            emoji={gridMeal.emoji}
                            ratio="4 / 3"
                            loading="lazy"
                            sizes="(max-width: 760px) 100vw, 33vw"
                          />
                          <span className="menu-card__index">
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          <span className="menu-card__category">{gridMeal.category}</span>
                          {!gridMeal.available && (
                            <span className="menu-card__unavailable">{t('menu.unavailable')}</span>
                          )}
                        </div>
                        <div className="menu-card__body">
                          <div className="menu-card__topline">
                            <h2>{gridName}</h2>
                            <span>{formatPrice(gridMeal.price)}</span>
                          </div>
                          <p>{gridMeal.description}</p>
                          <div className="menu-card__actions">
                            <button
                              type="button"
                              className="btn btn--link btn--small"
                              onClick={() => selectFromGrid(index)}
                            >
                              {t('menu.reopenSelector')}
                              <Icon name="arrowUpRight" size={15} />
                            </button>
                            <button
                              type="button"
                              className="btn btn--primary btn--small"
                              onClick={(event) =>
                                requestAdd(
                                  gridMeal,
                                  event.currentTarget
                                    .closest('.menu-card')
                                    ?.querySelector('.food-image'),
                                )
                              }
                              disabled={!gridMeal.available || !restaurant.open}
                            >
                              <Icon name={gridMeal.available ? 'plus' : 'alert'} size={15} />
                              {gridMeal.available && restaurant.open
                                ? t('menu.gridAdd')
                                : t('menu.unavailable')}
                            </button>
                          </div>
                        </div>
                      </article>
                    )
                  })}
                </div>
              )}
            </div>
          </section>

          <section className="menu-info-section" aria-labelledby="house-info-grid-title">
            <div className="shell menu-info">
              <div className="menu-info__intro">
                <p className="eyebrow eyebrow--small">{t('menu.about')}</p>
                <h2 id="house-info-grid-title">{restaurantLabel}</h2>
                <p>
                  {language === 'ar' && restaurant.taglineAr
                    ? restaurant.taglineAr
                    : restaurant.tagline}
                </p>
                <ZelligeBand className="menu-info__band" />
              </div>
              <dl className="menu-info__facts">
                <div>
                  <dt>
                    <Icon name="pin" size={16} />
                    {t('menu.address')}
                  </dt>
                  <dd>
                    {language === 'ar' && restaurant.addressAr
                      ? restaurant.addressAr
                      : restaurant.address}
                  </dd>
                </div>
                <div>
                  <dt>
                    <Icon name="phone" size={16} />
                    {t('menu.phone')}
                  </dt>
                  <dd dir="ltr">{restaurant.phone}</dd>
                </div>
                <div>
                  <dt>
                    <Icon name="clock" size={16} />
                    {t('menu.service')}
                  </dt>
                  <dd>{t('menu.serviceValue')}</dd>
                </div>
                <div>
                  <dt>
                    <Icon name="moto" size={16} />
                    {t('menu.delivery')}
                  </dt>
                  <dd>{restaurant.deliveryTime}</dd>
                </div>
              </dl>
            </div>
          </section>
        </>
      )}

      <ConfirmDialog
        open={Boolean(conflictMeal)}
        onClose={() => setConflictMeal(null)}
        onConfirm={confirmReplaceCart}
        title={t('menu.conflictTitle')}
        description={t('menu.conflictText', {
          current: currentCartName || '—',
          next: restaurantLabel,
        })}
        confirmLabel={t('menu.conflictConfirm')}
      />
    </div>
  )
}
