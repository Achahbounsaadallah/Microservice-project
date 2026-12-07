// Service restaurant via la gateway :
// GET /api/restaurants
// GET /api/restaurants/{id}
// GET /api/restaurants/{id}/meals
import { apiRequest, mockDelay, mockError, USE_MOCK } from './client.js'
import { demoMeals, demoRestaurants } from '../data/demo.js'
import {
  getEmojiForMeal,
  getFallbackRestaurantImage,
  getFallbackMealImage,
  getThemeForMeal,
} from '../utils/presentation.js'

const KNOWN_CITIES = ['Casablanca', 'Rabat', 'Marrakech', 'Fès', 'Fes', 'Tanger', 'Agadir', 'Meknès']

export function inferCity(address = '') {
  const found = KNOWN_CITIES.find((city) =>
    String(address).toLowerCase().includes(city.toLowerCase()),
  )
  if (found) return found === 'Fes' ? 'Fès' : found

  const parts = String(address)
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)
  return parts.at(-1) || 'Maroc'
}

export function normalizeRestaurant(raw) {
  const restaurant = {
    ...raw,
    id: raw?.id,
    name: raw?.name || 'Restaurant sans nom',
    address: raw?.address || '',
    phone: raw?.phone || '',
    open: Boolean(raw?.open ?? raw?.isOpen ?? raw?.active),
    city: raw?.city || inferCity(raw?.address),
    imageUrl: raw?.imageUrl || raw?.image || getFallbackRestaurantImage(raw),
    cuisine: raw?.cuisine || 'Cuisine marocaine',
    tagline: raw?.tagline || 'Une maison marocaine à découvrir.',
    deliveryTime: raw?.deliveryTime || '30–45 min',
    priceLevel: raw?.priceLevel || '—',
  }
  return restaurant
}

export function normalizeMeal(raw, index = 0) {
  const normalized = {
    ...raw,
    id: raw?.id,
    restaurantId: raw?.restaurantId,
    name: raw?.name || 'Plat du jour',
    description: raw?.description || '',
    price: Number(raw?.price ?? 0),
    available: Boolean(raw?.available),
    imageUrl: raw?.imageUrl || raw?.image || getFallbackMealImage(raw),
    emoji: getEmojiForMeal(raw),
    category: raw?.category || (index === 0 ? 'Signature' : 'La carte'),
  }
  normalized.theme = getThemeForMeal(normalized)
  return normalized
}

export async function getRestaurants({ signal } = {}) {
  if (USE_MOCK) {
    await mockDelay()
    return demoRestaurants.map(normalizeRestaurant)
  }

  const payload = await apiRequest('/api/restaurants', { signal })
  if (!Array.isArray(payload)) {
    throw new Error('Format de réponse inattendu pour la liste des restaurants.')
  }
  return payload.map(normalizeRestaurant)
}

export async function getRestaurant(restaurantId, { signal } = {}) {
  if (USE_MOCK) {
    await mockDelay(180)
    const found = demoRestaurants.find(
      (restaurant) => String(restaurant.id) === String(restaurantId),
    )
    if (!found) throw mockError('Restaurant introuvable.', 404)
    return normalizeRestaurant(found)
  }

  const payload = await apiRequest(`/api/restaurants/${encodeURIComponent(restaurantId)}`, {
    signal,
  })
  return normalizeRestaurant(payload)
}

export async function getMeals(restaurantId, { signal } = {}) {
  if (USE_MOCK) {
    await mockDelay(260)
    return demoMeals
      .filter((meal) => String(meal.restaurantId) === String(restaurantId))
      .map(normalizeMeal)
  }

  const payload = await apiRequest(
    `/api/restaurants/${encodeURIComponent(restaurantId)}/meals`,
    { signal },
  )
  if (!Array.isArray(payload)) {
    throw new Error('Format de réponse inattendu pour la carte du restaurant.')
  }
  return payload.map(normalizeMeal)
}
