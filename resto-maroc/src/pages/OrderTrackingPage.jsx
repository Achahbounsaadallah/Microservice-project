import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { getOrder } from '../api/catalog.js'
import { getDeliveryForOrder } from '../api/delivery.js'
import OrderTimeline, { OrderStatusBadge } from '../components/OrderTimeline.jsx'
import FoodImage from '../components/ui/FoodImage.jsx'
import Icon from '../components/ui/Icon.jsx'
import { ArchOrnament, ZelligeBackdrop } from '../components/ui/Motifs.jsx'
import { ErrorPanel, PageLoader } from '../components/ui/States.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useLanguage } from '../context/LanguageContext.jsx'
import { formatDate, formatPrice, formatTime } from '../utils/format.js'
import { isCancelled, normalizeStatus } from '../utils/orderStatus.js'

const REFRESH_MS = 10_000

function statusKey(status) {
  const normalized = normalizeStatus(status)
  if (normalized === 'OUT_FOR_DELIVERY') return 'out'
  if (normalized === 'CANCELLED') return 'cancelled'
  return normalized.toLowerCase()
}

export default function OrderTrackingPage() {
  const { orderId } = useParams()
  const { t, language } = useLanguage()
  const { user } = useAuth()
  const location = useLocation()
  const [order, setOrder] = useState(null)
  const [delivery, setDelivery] = useState(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState(null)
  const [lastUpdated, setLastUpdated] = useState(null)
  const [reloadToken, setReloadToken] = useState(0)
  const mountedRef = useRef(true)
  const justOrdered = Boolean(location.state?.justOrdered)
  const paymentPending = Boolean(location.state?.paymentPending)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  useEffect(() => {
    document.title = `${t('tracking.eyebrow')} — Dar Tabkha`
  }, [t])

  const loadOrder = useCallback(
    async ({ signal, silent = false } = {}) => {
      if (!user?.userId) return
      if (silent) setRefreshing(true)
      else setLoading(true)
      setError(null)

      try {
        const data = await getOrder(orderId, user, { signal })
        if (signal?.aborted || !mountedRef.current) return
        setOrder(data)
        setLastUpdated(new Date())

        if (['OUT_FOR_DELIVERY', 'DELIVERED'].includes(data.status)) {
          try {
            const deliveryInfo = await getDeliveryForOrder(data.id, data.status, {
              signal,
            })
            if (!signal?.aborted && mountedRef.current) setDelivery(deliveryInfo)
          } catch {
            if (!signal?.aborted && mountedRef.current) setDelivery(null)
          }
        } else {
          setDelivery(null)
        }
      } catch (requestError) {
        if (requestError?.name === 'AbortError' || signal?.aborted) return
        if (!silent || !order) setError(requestError)
      } finally {
        if (!signal?.aborted && mountedRef.current) {
          setLoading(false)
          setRefreshing(false)
        }
      }
    },
    [orderId, user, order],
  )

  useEffect(() => {
    const controller = new AbortController()
    loadOrder({ signal: controller.signal })
    return () => controller.abort()
    // loadOrder change chaque fois que la commande est rechargée : on ne veut
    // relancer une requête que sur changement d'identifiant ou demande manuelle.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId, reloadToken])

  // Rafraîchissement automatique toutes les 10 secondes, en pause quand
  // l'onglet est en arrière-plan pour ne pas solliciter la gateway inutilement.
  useEffect(() => {
    if (!order || isCancelled(order.status) || order.status === 'DELIVERED') {
      return undefined
    }

    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        loadOrder({ silent: true })
      }
    }, REFRESH_MS)

    return () => window.clearInterval(interval)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [order?.status, order?.id, loadOrder])

  const handleRefresh = () => setReloadToken((value) => value + 1)

  if (loading && !order) {
    return (
      <div className="tracking-page tracking-page--state">
        <PageLoader label={t('tracking.loading')} fullPage />
      </div>
    )
  }

  if (error && !order) {
    const notFound = error?.status === 404
    return (
      <div className="tracking-page tracking-page--state">
        <div className="shell tracking-error">
          <ErrorPanel
            title={notFound ? t('tracking.notFoundTitle') : t('tracking.errorTitle')}
            message={
              notFound
                ? t('tracking.notFoundText')
                : error?.status === 0
                  ? t('error.network')
                  : error?.message || t('error.generic')
            }
            onRetry={notFound ? undefined : handleRefresh}
          />
          <Link to="/mes-commandes" className="btn btn--link">
            <Icon name="arrowLeft" size={17} />
            {t('tracking.backOrders')}
          </Link>
        </div>
      </div>
    )
  }

  if (!order) return null

  const status = normalizeStatus(order.status)
  const cancelled = isCancelled(status)
  const delivered = status === 'DELIVERED'
  const activeStatusKey = statusKey(status)
  const restaurantName = order.restaurantName || t('orders.restaurantFallback')
  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0)
  const showDriver = ['OUT_FOR_DELIVERY', 'DELIVERED'].includes(status)
  const driver = delivery?.driver
  const canCall = driver?.phone

  return (
    <section className="tracking-page" aria-labelledby="tracking-title">
      <ZelligeBackdrop className="tracking-page__pattern" opacity={0.055} />

      <div className="shell tracking-hero">
        <div className="tracking-hero__copy">
          <Link to="/mes-commandes" className="tracking-hero__back">
            <Icon name="arrowLeft" size={16} />
            {t('tracking.backOrders')}
          </Link>
          <p className="eyebrow">
            <span className="eyebrow__line" aria-hidden="true" />
            {t('tracking.eyebrow')}
          </p>
          <h1 id="tracking-title" className="display-title">
            {cancelled
              ? t('tracking.cancelledTitle')
              : t(`tracking.headline.${activeStatusKey}`)}
          </h1>
          <div className="tracking-hero__meta">
            <span>{t('tracking.order', { number: order.orderNumber })}</span>
            <span aria-hidden="true">·</span>
            <span>{t('tracking.placedAt', { date: formatDate(order.createdAt, language) })}</span>
          </div>
          <div className="tracking-hero__badges">
            <OrderStatusBadge status={order.status} />
            <span className="tracking-simulated">
              <Icon name="card" size={14} />
              {t('cart.paymentSimulated')}
            </span>
          </div>
          {(justOrdered || paymentPending) && (
            <div className={`form-notice ${paymentPending ? 'form-notice--warning' : ''}`} role="status">
              <Icon name={paymentPending ? 'alert' : 'check'} size={17} />
              {paymentPending
                ? t('cart.checkoutAlreadyPaid')
                : t('cart.orderConfirmed')}
            </div>
          )}
        </div>

        <div className="tracking-hero__actions">
          <span className="tracking-auto">
            <span className="live-dot" aria-hidden="true" />
            {t('tracking.auto')}
          </span>
          <button
            type="button"
            className="btn btn--outline btn--small"
            onClick={handleRefresh}
            disabled={refreshing}
          >
            <Icon name="refresh" size={16} className={refreshing ? 'spin' : ''} />
            {t('tracking.refresh')}
          </button>
          {lastUpdated && (
            <span className="tracking-updated">
              {t('tracking.updated', { time: formatTime(lastUpdated, language) })}
            </span>
          )}
        </div>
      </div>

      {cancelled ? (
        <div className="shell tracking-cancelled" role="status">
          <span className="tracking-cancelled__icon" aria-hidden="true">
            <Icon name="alert" size={22} />
          </span>
          <div>
            <h2>{t('tracking.cancelledTitle')}</h2>
            <p>{t('tracking.cancelledText')}</p>
          </div>
        </div>
      ) : (
        <div className="shell tracking-board">
          <article className={`tracking-progress ${delivered ? 'is-delivered' : ''}`}>
            <ArchOrnament className="tracking-progress__arch" />
            <div className="tracking-progress__head">
              <div>
                <p className="eyebrow eyebrow--small">{t('tracking.timeline')}</p>
                <h2>{t(`tracking.status.${activeStatusKey}`)}</h2>
                <p>{t(`tracking.status.${activeStatusKey}Text`)}</p>
              </div>
              {!delivered && (
                <div className="tracking-eta">
                  <span>{t('tracking.etaLabel')}</span>
                  <strong>{t('tracking.eta')}</strong>
                </div>
              )}
            </div>

            <OrderTimeline status={order.status} />

            <div className="tracking-progress__footer">
              <span>
                <Icon name="file" size={15} />
                {t('tracking.order', { number: order.orderNumber })}
              </span>
              <span>
                <Icon name="shield" size={15} />
                {t('tracking.paymentNote')}
              </span>
            </div>
          </article>

          <aside className="tracking-side">
            <article className="tracking-driver">
              <div className="tracking-driver__head">
                <p className="eyebrow eyebrow--small">{t('tracking.driver')}</p>
                <span className="tracking-driver__status">
                  {delivered
                    ? t('tracking.status.delivered')
                    : showDriver
                      ? t('tracking.status.out')
                      : t('tracking.status.waiting')}
                </span>
              </div>

              {showDriver && driver ? (
                <div className="tracking-driver__body">
                  <span className="tracking-driver__avatar" aria-hidden="true">
                    {driver.name
                      ? driver.name
                          .split(' ')
                          .filter(Boolean)
                          .slice(0, 2)
                          .map((part) => part[0])
                          .join('')
                          .toUpperCase()
                      : 'DT'}
                  </span>
                  <div>
                    <strong>{driver.name || 'Livreur Dar Tabkha'}</strong>
                    <span>{delivered ? t('tracking.status.delivered') : t('tracking.status.outText')}</span>
                  </div>
                  {canCall && (
                    <a
                      href={`tel:${driver.phone.replace(/\s/g, '')}`}
                      className="tracking-driver__call"
                      aria-label={t('tracking.driverContact', { name: driver.name || '' })}
                    >
                      <Icon name="phone" size={18} />
                    </a>
                  )}
                </div>
              ) : (
                <div className="tracking-driver__pending">
                  <span className="tracking-driver__moto" aria-hidden="true">
                    <Icon name="moto" size={26} />
                  </span>
                  <p>{t('tracking.driverPending')}</p>
                </div>
              )}
            </article>

            <article className="tracking-address">
              <p className="eyebrow eyebrow--small">{t('tracking.deliveryAddress')}</p>
              <p className="tracking-address__text">{order.deliveryAddress || '—'}</p>
              {order.customerPhone && (
                <a href={`tel:${order.customerPhone.replace(/\s/g, '')}`} className="tracking-address__phone" dir="ltr">
                  <Icon name="phone" size={15} />
                  {order.customerPhone}
                </a>
              )}
              <span className="tracking-address__restaurant">
                <Icon name="pin" size={15} />
                {restaurantName}
              </span>
            </article>
          </aside>
        </div>
      )}

      <div className="shell tracking-summary">
        <div className="tracking-summary__head">
          <div>
            <p className="eyebrow eyebrow--small">{t('tracking.summary')}</p>
            <h2>{restaurantName}</h2>
          </div>
          <span className="tracking-summary__count">
            {itemCount} {itemCount > 1 ? t('common.items') : t('common.item')}
          </span>
        </div>

        {order.items.length === 0 ? (
          <p className="tracking-summary__empty">{t('tracking.noItems')}</p>
        ) : (
          <ul className="tracking-items">
            {order.items.map((item) => (
              <li className="tracking-item" key={item.id}>
                <div className="tracking-item__media">
                  <FoodImage
                    src={item.imageUrl}
                    alt={item.name}
                    emoji={item.emoji}
                    ratio="1 / 1"
                    loading="lazy"
                    sizes="76px"
                  />
                </div>
                <div className="tracking-item__identity">
                  <strong>{item.name}</strong>
                  <span>
                    {item.quantity} × {formatPrice(item.unitPrice)}
                  </span>
                </div>
                <span className="tracking-item__total">{formatPrice(item.lineTotal)}</span>
              </li>
            ))}
          </ul>
        )}

        <dl className="tracking-totals">
          <div>
            <dt>{t('tracking.subtotal')}</dt>
            <dd>{formatPrice(order.subtotal)}</dd>
          </div>
          <div>
            <dt>{t('tracking.deliveryFee')}</dt>
            <dd>{formatPrice(order.deliveryFee)}</dd>
          </div>
          <div className="tracking-totals__total">
            <dt>{t('tracking.total')}</dt>
            <dd>{formatPrice(order.total)}</dd>
          </div>
        </dl>

        <div className="tracking-summary__footer">
          <span className="signature">Bssaha</span>
          <Link to="/mes-commandes" className="btn btn--link btn--small">
            {t('tracking.backOrders')}
            <Icon name="arrowRight" size={16} />
          </Link>
        </div>
      </div>
    </section>
  )
}
