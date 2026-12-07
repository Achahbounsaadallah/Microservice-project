import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { checkoutCart, markOrderPaid } from '../api/catalog.js'
import FoodImage from '../components/ui/FoodImage.jsx'
import Icon from '../components/ui/Icon.jsx'
import QuantityStepper from '../components/ui/QuantityStepper.jsx'
import { ArchOrnament, ZelligeBackdrop } from '../components/ui/Motifs.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useCart } from '../context/CartContext.jsx'
import { useLanguage } from '../context/LanguageContext.jsx'
import { formatPrice, isValidPhone } from '../utils/format.js'
import { readJSON, writeJSON, STORAGE_KEYS } from '../utils/storage.js'

function itemDisplayName(item, language) {
  return language === 'ar' && item.nameAr ? item.nameAr : item.name
}

export default function CartPage() {
  const { t, language } = useLanguage()
  const { user, isAuthenticated } = useAuth()
  const {
    cart,
    restaurant,
    items,
    itemCount,
    subtotal,
    deliveryFee,
    total,
    increment,
    decrement,
    removeItem,
    clearCart,
    maxQuantity,
  } = useCart()
  const navigate = useNavigate()

  const savedCheckout = readJSON(STORAGE_KEYS.checkout, {})
  const [address, setAddress] = useState(savedCheckout.address || '')
  const [phone, setPhone] = useState(savedCheckout.phone || '')
  const [paymentAccepted, setPaymentAccepted] = useState(false)
  const [errors, setErrors] = useState({})
  const [checkoutError, setCheckoutError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const paymentRef = useRef(null)

  useEffect(() => {
    document.title = `${t('nav.cart')} — Dar Tabkha`
  }, [t])

  if (!items.length || !restaurant) {
    return (
      <section className="cart-empty-page">
        <ZelligeBackdrop className="cart-empty-page__pattern" opacity={0.07} />
        <div className="shell cart-empty">
          <p className="eyebrow">
            <span className="eyebrow__line" aria-hidden="true" />
            {t('cart.eyebrow')}
          </p>
          <h1 className="display-title">{t('cart.emptyTitle')}</h1>
          <p>{t('cart.emptyText')}</p>
          <div className="cart-empty__visual" aria-hidden="true">
            <ArchOrnament className="cart-empty__arch" />
            <span>🍽️</span>
          </div>
          <Link to="/" className="btn btn--primary btn--large">
            {t('cart.browse')}
            <Icon name="arrowRight" size={18} />
          </Link>
        </div>
      </section>
    )
  }

  const restaurantName =
    language === 'ar' && restaurant.nameAr ? restaurant.nameAr : restaurant.name
  const redirectToLogin = '/connexion?redirect=%2Fpanier&reason=login-required'

  const validate = () => {
    const nextErrors = {}
    if (address.trim().length < 8) nextErrors.address = t('cart.errorAddress')
    if (!isValidPhone(phone)) nextErrors.phone = t('cart.errorPhone')
    if (!paymentAccepted) nextErrors.payment = t('cart.paymentRequired')
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      if (nextErrors.address) document.getElementById('delivery-address')?.focus()
      else if (nextErrors.phone) document.getElementById('delivery-phone')?.focus()
      else paymentRef.current?.focus()
      return false
    }
    return true
  }

  const handleCheckout = async (event) => {
    event.preventDefault()
    if (submitting) return

    setCheckoutError('')
    if (!isAuthenticated) {
      navigate(redirectToLogin)
      return
    }
    if (!validate()) return

    setSubmitting(true)
    try {
      const order = await checkoutCart({
        user,
        cart,
        deliveryAddress: address,
        customerPhone: phone,
      })

      let paymentPending = false
      try {
        await markOrderPaid(order.id)
      } catch {
        paymentPending = true
      }

      writeJSON(STORAGE_KEYS.checkout, { address, phone })
      clearCart()
      navigate(`/commandes/${order.id}`, {
        replace: true,
        state: { justOrdered: true, paymentPending },
      })
    } catch (error) {
      setCheckoutError(
        error?.status === 0
          ? t('error.network')
          : error?.message || t('cart.checkoutError'),
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="cart-page" aria-labelledby="cart-title">
      <ZelligeBackdrop className="cart-page__pattern" opacity={0.05} />
      <div className="shell">
        <header className="cart-page__head">
          <div>
            <p className="eyebrow">
              <span className="eyebrow__line" aria-hidden="true" />
              {t('cart.eyebrow')}
            </p>
            <h1 id="cart-title" className="display-title">
              {t('cart.title')}
            </h1>
          </div>
          <span className="cart-page__count">
            {itemCount} {itemCount > 1 ? t('common.items') : t('common.item')}
          </span>
        </header>

        <form className="cart-layout" onSubmit={handleCheckout} noValidate>
          <div className="cart-main">
            <div className="cart-restaurant">
              <Link to={`/restaurants/${restaurant.id}`} className="cart-restaurant__identity">
                <span className="cart-restaurant__image">
                  <FoodImage
                    src={restaurant.imageUrl}
                    alt={restaurantName}
                    emoji="🍽️"
                    ratio="1 / 1"
                    loading="lazy"
                    sizes="72px"
                  />
                </span>
                <span>
                  <small>{t('cart.from', { restaurant: restaurantName })}</small>
                  <strong>{restaurantName}</strong>
                  <span>{restaurant.city}</span>
                </span>
              </Link>
              <span className="cart-restaurant__rule">
                <Icon name="lock" size={14} />
                {t('cart.singleRestaurant')}
              </span>
            </div>

            <div className="cart-items" aria-label={t('cart.summary')}>
              {items.map((item) => {
                const displayName = itemDisplayName(item, language)
                return (
                  <article className="cart-item" key={item.id}>
                    <div className="cart-item__media">
                      <FoodImage
                        src={item.imageUrl}
                        alt={displayName}
                        emoji={item.emoji || '🍽️'}
                        ratio="1 / 1"
                        loading="lazy"
                        sizes="112px"
                      />
                    </div>
                    <div className="cart-item__content">
                      <div>
                        <h2>{displayName}</h2>
                        <span className="cart-item__unit">{formatPrice(item.price)}</span>
                      </div>
                      <div className="cart-item__controls">
                        <QuantityStepper
                          quantity={item.quantity}
                          onIncrement={() => increment(item.id)}
                          onDecrement={() => decrement(item.id)}
                          decreaseLabel={t('cart.decrease', { name: displayName })}
                          increaseLabel={t('cart.increase', { name: displayName })}
                          max={maxQuantity}
                        />
                        <button
                          type="button"
                          className="cart-item__remove"
                          onClick={() => removeItem(item.id)}
                          aria-label={t('cart.remove', { name: displayName })}
                        >
                          <Icon name="trash" size={17} />
                        </button>
                      </div>
                    </div>
                    <strong className="cart-item__line-total">
                      {formatPrice(item.price * item.quantity)}
                    </strong>
                  </article>
                )
              })}
            </div>

            <div className="cart-form-section">
              <div className="cart-form-section__head">
                <span className="cart-form-section__index">01</span>
                <div>
                  <h2>{t('cart.formTitle')}</h2>
                  <p>{t('cart.formLead')}</p>
                </div>
              </div>

              <div className="checkout-form">
                <div className="form-field">
                  <label htmlFor="delivery-address">{t('cart.address')}</label>
                  <div className={`input-shell ${errors.address ? 'has-error' : ''}`}>
                    <Icon name="pin" size={18} className="input-shell__icon" />
                    <textarea
                      id="delivery-address"
                      name="address"
                      value={address}
                      onChange={(event) => {
                        setAddress(event.target.value)
                        setErrors((current) => ({ ...current, address: '' }))
                        setCheckoutError('')
                      }}
                      placeholder={t('cart.addressPlaceholder')}
                      autoComplete="street-address"
                      rows={2}
                      aria-invalid={Boolean(errors.address)}
                      aria-describedby={errors.address ? 'delivery-address-error' : undefined}
                    />
                  </div>
                  {errors.address && (
                    <p className="form-error" id="delivery-address-error">
                      {errors.address}
                    </p>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="delivery-phone">{t('cart.phone')}</label>
                  <div className={`input-shell ${errors.phone ? 'has-error' : ''}`}>
                    <Icon name="phone" size={18} className="input-shell__icon" />
                    <input
                      id="delivery-phone"
                      name="phone"
                      type="tel"
                      value={phone}
                      onChange={(event) => {
                        setPhone(event.target.value)
                        setErrors((current) => ({ ...current, phone: '' }))
                        setCheckoutError('')
                      }}
                      placeholder={t('cart.phonePlaceholder')}
                      autoComplete="tel"
                      dir="ltr"
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={errors.phone ? 'delivery-phone-error' : undefined}
                    />
                  </div>
                  {errors.phone && (
                    <p className="form-error" id="delivery-phone-error">
                      {errors.phone}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="payment-card">
              <div className="payment-card__head">
                <span className="payment-card__icon" aria-hidden="true">
                  <Icon name="card" size={22} />
                </span>
                <div>
                  <h2>{t('cart.paymentTitle')}</h2>
                  <p>{t('cart.paymentText')}</p>
                </div>
                <span className="payment-card__badge">{t('cart.paymentSimulated')}</span>
              </div>
              <div className="payment-card__check">
                <label className={`checkbox-row ${errors.payment ? 'has-error' : ''}`}>
                  <input
                    ref={paymentRef}
                    type="checkbox"
                    checked={paymentAccepted}
                    onChange={(event) => {
                      setPaymentAccepted(event.target.checked)
                      setErrors((current) => ({ ...current, payment: '' }))
                    }}
                    aria-invalid={Boolean(errors.payment)}
                    aria-describedby={errors.payment ? 'payment-error' : undefined}
                  />
                  <span className="checkbox-row__box" aria-hidden="true">
                    <Icon name="check" size={13} />
                  </span>
                  <span>{t('cart.paymentCheck')}</span>
                </label>
                {errors.payment && (
                  <p className="form-error" id="payment-error">
                    {errors.payment}
                  </p>
                )}
              </div>
            </div>
          </div>

          <aside className="cart-summary" aria-labelledby="summary-title">
            <ArchOrnament className="cart-summary__arch" />
            <div className="cart-summary__head">
              <p className="eyebrow eyebrow--small">{t('cart.eyebrow')}</p>
              <h2 id="summary-title">{t('cart.summaryTitle')}</h2>
            </div>

            <div className="cart-summary__restaurant">
              <span>{t('cart.from', { restaurant: restaurantName })}</span>
              <span>{restaurant.city}</span>
            </div>

            <dl className="cart-summary__lines">
              <div>
                <dt>{t('cart.subtotal')}</dt>
                <dd>{formatPrice(subtotal)}</dd>
              </div>
              <div>
                <dt>{t('cart.delivery')}</dt>
                <dd>{formatPrice(deliveryFee)}</dd>
              </div>
            </dl>

            <div className="cart-summary__total">
              <span>{t('cart.total')}</span>
              <strong>{formatPrice(total)}</strong>
            </div>

            {checkoutError && (
              <div className="form-alert" role="alert">
                <Icon name="alert" size={18} />
                <span>{checkoutError}</span>
              </div>
            )}

            {!restaurant.open && (
              <p className="cart-summary__closed">
                <Icon name="alert" size={16} />
                {t('cart.restaurantClosed')}
              </p>
            )}

            {isAuthenticated ? (
              <button
                type="submit"
                className="btn btn--primary btn--large cart-summary__submit"
                disabled={submitting || !restaurant.open}
              >
                {submitting ? (
                  <>
                    <span className="btn__spinner" aria-hidden="true" />
                    {t('cart.processing')}
                  </>
                ) : (
                  <>
                    <Icon name="lock" size={17} />
                    {t('cart.checkout')}
                    <span className="btn__price">{formatPrice(total)}</span>
                  </>
                )}
              </button>
            ) : (
              <div className="cart-login-block">
                <p>
                  <strong>{t('cart.loginTitle')}</strong>
                  <span>{t('cart.loginText')}</span>
                </p>
                <Link to={redirectToLogin} className="btn btn--primary btn--large">
                  <Icon name="user" size={18} />
                  {t('cart.loginButton')}
                </Link>
              </div>
            )}

            <p className="cart-summary__note">
              <Icon name="moto" size={16} />
              {t('cart.deliveryNote')}
            </p>
            <div className="cart-summary__payment-note">
              <Icon name="card" size={15} />
              {t('footer.notice')}
            </div>
            <Link to={`/restaurants/${restaurant.id}`} className="btn btn--link btn--small">
              <Icon name="arrowLeft" size={16} />
              {t('cart.backToMenu')}
            </Link>
          </aside>
        </form>
      </div>
    </section>
  )
}
