import { Link } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext.jsx'
import FoodImage from './ui/FoodImage.jsx'
import Icon from './ui/Icon.jsx'

export default function RestaurantCard({ restaurant, featured = false, index = 0 }) {
  const { t, language } = useLanguage()
  const name = language === 'ar' && restaurant.nameAr ? restaurant.nameAr : restaurant.name
  const city = language === 'ar' && restaurant.cityAr ? restaurant.cityAr : restaurant.city
  const cuisine =
    language === 'ar' && restaurant.cuisineAr ? restaurant.cuisineAr : restaurant.cuisine
  const tagline =
    language === 'ar' && restaurant.taglineAr ? restaurant.taglineAr : restaurant.tagline
  const address =
    language === 'ar' && restaurant.addressAr ? restaurant.addressAr : restaurant.address
  const isOpen = Boolean(restaurant.open)

  return (
    <article
      className={`restaurant-card ${featured ? 'restaurant-card--featured' : ''} ${
        isOpen ? 'is-open' : 'is-closed'
      }`}
      style={{ '--card-index': index }}
    >
      <div className="restaurant-card__media">
        <FoodImage
          src={restaurant.imageUrl}
          alt={t('card.imageAlt', { name, city })}
          emoji="🍽️"
          ratio={featured ? '5 / 4' : '4 / 3'}
          loading={index < 2 ? 'eager' : 'lazy'}
          sizes={featured ? '(max-width: 760px) 100vw, 55vw' : '(max-width: 760px) 100vw, 30vw'}
        />
        <span className={`status-pill ${isOpen ? 'is-open' : 'is-closed'}`}>
          <span className="status-pill__dot" aria-hidden="true" />
          {isOpen ? t('common.open') : t('common.closed')}
        </span>
        {featured && isOpen && (
          <span className="featured-flag">
            <Icon name="sparkles" size={15} />
            {t('card.featured')}
          </span>
        )}
      </div>

      <div className="restaurant-card__body">
        <div className="restaurant-card__topline">
          <span>{cuisine}</span>
          <span className="restaurant-card__city">
            <Icon name="pin" size={14} />
            {city}
          </span>
        </div>
        <h3 className="restaurant-card__title">
          {isOpen ? (
            <Link
              to={`/restaurants/${restaurant.id}`}
              className="restaurant-card__link"
              aria-label={`${t('card.viewMenu')} — ${name}`}
            >
              {name}
            </Link>
          ) : (
            <span>{name}</span>
          )}
        </h3>
        <p className="restaurant-card__tagline">{tagline}</p>

        <div className="restaurant-card__details">
          <span className="restaurant-card__detail">
            <Icon name="pin" size={15} />
            {address}
          </span>
          <span className="restaurant-card__detail" dir="ltr">
            <Icon name="phone" size={15} />
            {restaurant.phone || '—'}
          </span>
        </div>

        <div className="restaurant-card__footer">
          <span className="restaurant-card__time">
            <Icon name="clock" size={15} />
            {restaurant.deliveryTime}
          </span>
          {isOpen ? (
            <span className="text-link">
              {t('card.viewMenu')}
              <Icon name="arrowRight" size={17} />
            </span>
          ) : (
            <span className="restaurant-card__closed">
              {t('card.closedText')}
            </span>
          )}
        </div>
      </div>
    </article>
  )
}
