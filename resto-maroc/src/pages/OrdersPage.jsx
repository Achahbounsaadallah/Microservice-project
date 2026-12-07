import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { getMyOrders } from '../api/catalog.js'
import { OrderStatusBadge } from '../components/OrderTimeline.jsx'
import FoodImage from '../components/ui/FoodImage.jsx'
import Icon from '../components/ui/Icon.jsx'
import { ArchOrnament, ZelligeBackdrop } from '../components/ui/Motifs.jsx'
import { EmptyPanel, ErrorPanel, PageLoader } from '../components/ui/States.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useLanguage } from '../context/LanguageContext.jsx'
import { formatDate, formatPrice } from '../utils/format.js'

function OrderAvatar({ item }) {
  return (
    <span className="order-avatar">
      <FoodImage
        src={item.imageUrl}
        alt=""
        emoji={item.emoji || '🍽️'}
        ratio="1 / 1"
        loading="lazy"
        sizes="56px"
        width={56}
        height={56}
      />
    </span>
  )
}

export default function OrdersPage() {
  const { t, language } = useLanguage()
  const { user } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState(null)
  const [reloadToken, setReloadToken] = useState(0)

  useEffect(() => {
    document.title = `${t('nav.orders')} — Dar Tabkha`
  }, [t])

  const loadOrders = useCallback(
    async (signal, isRefresh = false) => {
      if (!user?.userId) return
      if (isRefresh) setRefreshing(true)
      else setLoading(true)
      setError(null)
      try {
        const data = await getMyOrders(user, { signal })
        if (!signal?.aborted) setOrders(data)
      } catch (requestError) {
        if (requestError?.name !== 'AbortError' && !signal?.aborted) {
          setError(requestError)
        }
      } finally {
        if (!signal?.aborted) {
          setLoading(false)
          setRefreshing(false)
        }
      }
    },
    [user],
  )

  useEffect(() => {
    const controller = new AbortController()
    loadOrders(controller.signal)
    return () => controller.abort()
  }, [loadOrders, reloadToken])

  const countLabel = useMemo(
    () =>
      orders.length > 1
        ? t('orders.countPlural', { count: orders.length })
        : t('orders.count', { count: orders.length }),
    [orders.length, t],
  )

  return (
    <section className="orders-page" aria-labelledby="orders-title">
      <ZelligeBackdrop className="orders-page__pattern" opacity={0.055} />
      <div className="shell">
        <header className="orders-hero">
          <div>
            <p className="eyebrow">
              <span className="eyebrow__line" aria-hidden="true" />
              {t('orders.eyebrow')}
            </p>
            <h1 id="orders-title" className="display-title">
              {t('orders.title')}
            </h1>
            <p className="orders-hero__lead">{t('orders.lead')}</p>
          </div>
          <div className="orders-hero__aside">
            <span className="orders-hero__user">
              {user?.email}
            </span>
            <button
              type="button"
              className="btn btn--outline btn--small"
              onClick={() => setReloadToken((value) => value + 1)}
              disabled={loading || refreshing}
            >
              <Icon name="refresh" size={16} className={refreshing ? 'spin' : ''} />
              {t('orders.refresh')}
            </button>
          </div>
        </header>

        <div className="orders-toolbar">
          <span>{loading ? t('common.loading') : countLabel}</span>
          <span className="orders-toolbar__line" aria-hidden="true" />
          <span className="orders-toolbar__secure">
            <Icon name="lock" size={14} />
            {t('orders.secure')}
          </span>
        </div>

        {loading && orders.length === 0 ? (
          <PageLoader label={t('orders.loading')} />
        ) : error && orders.length === 0 ? (
          <ErrorPanel
            title={t('error.loadOrders')}
            message={error?.status === 0 ? t('error.network') : error.message}
            onRetry={() => setReloadToken((value) => value + 1)}
          />
        ) : orders.length === 0 ? (
          <div className="orders-empty">
            <EmptyPanel
              icon="file"
              title={t('orders.emptyTitle')}
              text={t('orders.emptyText')}
              action={
                <Link to="/" className="btn btn--primary">
                  {t('orders.browse')}
                  <Icon name="arrowRight" size={18} />
                </Link>
              }
            />
          </div>
        ) : (
          <>
            {error && (
              <ErrorPanel
                compact
                message={error?.status === 0 ? t('error.network') : error.message}
                onRetry={() => setReloadToken((value) => value + 1)}
              />
            )}
            <div className="orders-list">
              {orders.map((order, index) => {
                const date = formatDate(order.createdAt, language)
                const restaurantName = order.restaurantName || t('orders.restaurantFallback')
                const count = order.items.reduce((sum, item) => sum + item.quantity, 0)
                const previewItems = order.items.slice(0, 3)
                const remainingCount = order.items.length - previewItems.length

                return (
                  <article className="order-card" key={order.id} style={{ '--order-index': index }}>
                    <div className="order-card__top">
                      <div className="order-card__identity">
                        <span className="order-card__number">
                          {t('orders.order', { number: order.orderNumber })}
                        </span>
                        <span className="order-card__date">
                          {t('orders.placedAt', { date })}
                        </span>
                      </div>
                      <OrderStatusBadge status={order.status} />
                    </div>

                    <div className="order-card__main">
                      <div className="order-card__restaurant">
                        <span className="order-card__eyebrow">{t('cart.from', { restaurant: restaurantName })}</span>
                        <h2>{restaurantName}</h2>
                        <div className="order-card__items-preview">
                          <div className="order-card__avatars">
                            {previewItems.map((item) => (
                              <OrderAvatar item={item} key={item.id} />
                            ))}
                            {remainingCount > 0 && (
                              <span className="order-avatar order-avatar--more">+{remainingCount}</span>
                            )}
                          </div>
                          <span className="order-card__items-label">
                            {count} {count > 1 ? t('common.items') : t('common.item')}
                          </span>
                        </div>
                        <p className="order-card__dish-names">
                          {order.items
                            .slice(0, 2)
                            .map((item) => item.name)
                            .join(' · ')}
                          {order.items.length > 2 ? '…' : ''}
                        </p>
                      </div>

                      <div className="order-card__aside">
                        <span className="order-card__total-label">{t('orders.total')}</span>
                        <strong className="order-card__total">{formatPrice(order.total)}</strong>
                        <span className="order-card__simulated">
                          <Icon name="card" size={14} />
                          {t('orders.payment')}
                        </span>
                        <Link
                          to={`/commandes/${order.id}`}
                          className="btn btn--primary btn--small order-card__cta"
                        >
                          {t('orders.track')}
                          <Icon name="arrowRight" size={16} />
                        </Link>
                      </div>
                    </div>

                    <ArchOrnament className="order-card__arch" />
                  </article>
                )
              })}
            </div>
          </>
        )}
      </div>
    </section>
  )
}
