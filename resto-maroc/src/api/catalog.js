// Service panier / commande via la gateway :
// POST   /api/v1/carts/current
// POST   /api/v1/carts/current/items
// DELETE /api/v1/carts/current/items
// POST   /api/v1/orders/checkout
// GET    /api/v1/orders
// GET    /api/v1/orders/{id}
// PATCH  /api/v1/orders/{id}/status
//
// Le service historique attend l'en-tête X-Customer-Id (UUID utilisateur) et
// travaille avec les UUID déterministes du catalogue. Le JWT est également
// envoyé par le client HTTP.
import { apiRequest, mockDelay, mockError, USE_MOCK } from './client.js'
import { toCatalogUuid, fromCatalogUuid } from '../utils/catalogUuid.js'
import { normalizeStatus } from '../utils/orderStatus.js'
import { getEmojiForMeal, getFallbackMealImage } from '../utils/presentation.js'
import { demoRestaurants, demoMeals } from '../data/demo.js'
import { DEMO_ACCOUNT } from './auth.js'
import { readJSON, writeJSON, STORAGE_KEYS } from '../utils/storage.js'

const MOCK_ORDER_SEED_VERSION = 1

function customerHeaders(customerId) {
  if (!customerId) {
    throw mockError('Session utilisateur introuvable. Reconnectez-vous.', 401)
  }
  return { 'X-Customer-Id': String(customerId) }
}

function normalizeOrderItem(item, index = 0) {
  const variantId = item?.variantId || item?.id
  const rawMealId = item?.mealId || variantId
  const numericMealId = fromCatalogUuid(rawMealId)
  const quantity = Number(item?.quantity ?? 1)
  const unitPrice = Number(item?.unitPrice ?? item?.price ?? 0)
  const lineTotal = Number(item?.lineTotal ?? unitPrice * quantity)
  const name = item?.mealName || item?.name || item?.variantName || 'Plat'

  return {
    id: item?.id || `item-${index}`,
    mealId: numericMealId ?? rawMealId ?? null,
    variantId,
    name,
    quantity,
    unitPrice,
    lineTotal,
    emoji: item?.emoji || getEmojiForMeal({ name }),
    imageUrl: item?.imageUrl || getFallbackMealImage({ name }),
  }
}

export function normalizeOrder(raw, knownRestaurantName = '') {
  const items = Array.isArray(raw?.items)
    ? raw.items.map(normalizeOrderItem)
    : []
  const computedSubtotal = items.reduce((sum, item) => sum + item.lineTotal, 0)
  const subtotal = Number(raw?.subtotal ?? computedSubtotal)
  const deliveryFee = Number(raw?.deliveryFee ?? raw?.shippingFee ?? 10)
  const total = Number(
    raw?.totalAmount ?? raw?.total ?? raw?.totalPrice ?? subtotal + deliveryFee,
  )

  return {
    ...raw,
    id: raw?.id,
    orderNumber: raw?.orderNumber || raw?.number || String(raw?.id || ''),
    restaurantId: raw?.restaurantId ?? null,
    restaurantName:
      raw?.restaurantName || raw?.restaurant?.name || knownRestaurantName || '',
    status: normalizeStatus(raw?.status),
    rawStatus: raw?.status,
    items,
    subtotal,
    deliveryFee,
    total,
    deliveryAddress: raw?.deliveryAddress || '',
    customerPhone: raw?.customerPhone || '',
    createdAt: raw?.createdAt || new Date().toISOString(),
    updatedAt: raw?.updatedAt || raw?.createdAt || new Date().toISOString(),
    paymentSimulated: true,
  }
}

// ---------------------------------------------------------------------------
// MODE DÉMO : commandes locales, progression temporelle et livreur simulé.
// ---------------------------------------------------------------------------

function buildSeedOrders() {
  const now = Date.now()
  const darZitoun = demoRestaurants.find((restaurant) => restaurant.id === 1)
  const caféOcean = demoRestaurants.find((restaurant) => restaurant.id === 3)
  const tajine = demoMeals.find((meal) => meal.id === 1)
  const harira = demoMeals.find((meal) => meal.id === 4)
  const fish = demoMeals.find((meal) => meal.id === 12)
  const briouates = demoMeals.find((meal) => meal.id === 13)
  const customerId = DEMO_ACCOUNT.userId

  return [
    {
      id: '6d1f7c62-4b9f-4a23-9e11-a4e99d340001',
      seedVersion: MOCK_ORDER_SEED_VERSION,
      orderNumber: 'DT-2026-1048',
      customerId,
      restaurantId: darZitoun.id,
      restaurantName: darZitoun.name,
      status: 'DELIVERED',
      simulation: false,
      items: [
        {
          id: 'seed-item-1',
          mealId: tajine.id,
          variantId: toCatalogUuid(tajine.id),
          name: tajine.name,
          emoji: tajine.emoji,
          imageUrl: tajine.imageUrl,
          quantity: 1,
          unitPrice: tajine.price,
          lineTotal: tajine.price,
        },
        {
          id: 'seed-item-2',
          mealId: harira.id,
          variantId: toCatalogUuid(harira.id),
          name: harira.name,
          emoji: harira.emoji,
          imageUrl: harira.imageUrl,
          quantity: 1,
          unitPrice: harira.price,
          lineTotal: harira.price,
        },
      ],
      subtotal: 110,
      deliveryFee: 10,
      total: 120,
      deliveryAddress: '18 Rue des Orangers, Gauthier, Casablanca',
      customerPhone: '+212 6 61 24 58 90',
      createdAt: new Date(now - 2 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(now - 2 * 24 * 60 * 60 * 1000 + 40 * 60 * 1000).toISOString(),
      paymentSimulated: true,
    },
    {
      id: '6d1f7c62-4b9f-4a23-9e11-a4e99d340002',
      seedVersion: MOCK_ORDER_SEED_VERSION,
      orderNumber: 'DT-2026-1063',
      customerId,
      restaurantId: caféOcean.id,
      restaurantName: caféOcean.name,
      status: 'PREPARING',
      simulation: false,
      items: [
        {
          id: 'seed-item-3',
          mealId: fish.id,
          variantId: toCatalogUuid(fish.id),
          name: fish.name,
          emoji: fish.emoji,
          imageUrl: fish.imageUrl,
          quantity: 1,
          unitPrice: fish.price,
          lineTotal: fish.price,
        },
        {
          id: 'seed-item-4',
          mealId: briouates.id,
          variantId: toCatalogUuid(briouates.id),
          name: briouates.name,
          emoji: briouates.emoji,
          imageUrl: briouates.imageUrl,
          quantity: 1,
          unitPrice: briouates.price,
          lineTotal: briouates.price,
        },
      ],
      subtotal: 146,
      deliveryFee: 10,
      total: 156,
      deliveryAddress: '18 Rue des Orangers, Gauthier, Casablanca',
      customerPhone: '+212 6 61 24 58 90',
      createdAt: new Date(now - 35 * 60 * 1000).toISOString(),
      updatedAt: new Date(now - 22 * 60 * 1000).toISOString(),
      paymentSimulated: true,
    },
  ]
}

function readMockOrders() {
  const stored = readJSON(STORAGE_KEYS.mockOrders, null)
  if (Array.isArray(stored)) return stored
  const seeded = buildSeedOrders()
  writeJSON(STORAGE_KEYS.mockOrders, seeded)
  return seeded
}

function writeMockOrders(orders) {
  writeJSON(STORAGE_KEYS.mockOrders, orders)
}

function simulateOrderStatus(order) {
  if (!order?.simulation) return order

  const elapsed = Date.now() - new Date(order.createdAt).getTime()
  let nextStatus = order.status

  if (nextStatus === 'PAID' && elapsed > 20_000) nextStatus = 'PREPARING'
  if (nextStatus === 'PREPARING' && elapsed > 55_000) nextStatus = 'OUT_FOR_DELIVERY'
  if (nextStatus === 'OUT_FOR_DELIVERY' && elapsed > 95_000) nextStatus = 'DELIVERED'

  if (nextStatus !== order.status) {
    const updated = {
      ...order,
      status: nextStatus,
      updatedAt: new Date().toISOString(),
    }
    const orders = readMockOrders().map((candidate) =>
      candidate.id === order.id ? updated : candidate,
    )
    writeMockOrders(orders)
    return updated
  }
  return order
}

function makeOrderFromCart({ customerId, cart, deliveryAddress, customerPhone }) {
  const now = new Date()
  const restaurant = cart.restaurant
  const items = cart.items.map((item, index) => ({
    id: `mock-item-${index}-${Date.now()}`,
    mealId: item.id,
    variantId: toCatalogUuid(item.id),
    name: item.name,
    emoji: item.emoji,
    imageUrl: item.imageUrl,
    quantity: item.quantity,
    unitPrice: item.price,
    lineTotal: item.price * item.quantity,
  }))
  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0)
  const deliveryFee = 10
  const datePart = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(
    now.getDate(),
  ).padStart(2, '0')}`
  const randomPart = String(Math.floor(1000 + Math.random() * 9000))

  return {
    id: crypto.randomUUID(),
    orderNumber: `DT-${datePart}-${randomPart}`,
    customerId,
    restaurantId: restaurant.id,
    restaurantName: restaurant.name,
    status: 'CREATED',
    simulation: true,
    items,
    subtotal,
    deliveryFee,
    total: subtotal + deliveryFee,
    deliveryAddress,
    customerPhone,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
    paymentSimulated: true,
  }
}

// ---------------------------------------------------------------------------
// API PUBLIQUE
// ---------------------------------------------------------------------------

export async function checkoutCart({
  user,
  cart,
  deliveryAddress,
  customerPhone,
  signal,
}) {
  if (!cart?.items?.length || !cart?.restaurant) {
    throw new Error('Le panier est vide.')
  }
  if (!user?.userId) {
    throw new Error('Connectez-vous pour commander.')
  }

  if (USE_MOCK) {
    await mockDelay(520)
    const order = makeOrderFromCart({
      customerId: user.userId,
      cart,
      deliveryAddress: deliveryAddress.trim(),
      customerPhone: customerPhone.trim(),
    })
    const orders = readMockOrders()
    writeMockOrders([order, ...orders])
    return normalizeOrder(order)
  }

  const headers = customerHeaders(user.userId)

  // On remet le panier serveur à zéro pour respecter la règle « un seul
  // restaurant à la fois » et éviter les reliquats d'une commande précédente.
  try {
    await apiRequest('/api/v1/carts/current/items', {
      method: 'DELETE',
      headers,
      signal,
    })
  } catch (error) {
    if (error?.status !== 404) throw error
  }

  await apiRequest('/api/v1/carts/current', {
    method: 'POST',
    headers,
    signal,
    body: { restaurantId: toCatalogUuid(cart.restaurant.id) },
  })

  for (const item of cart.items) {
    await apiRequest('/api/v1/carts/current/items', {
      method: 'POST',
      headers,
      signal,
      body: {
        variantId: toCatalogUuid(item.id),
        quantity: item.quantity,
      },
    })
  }

  const created = await apiRequest('/api/v1/orders/checkout', {
    method: 'POST',
    headers,
    signal,
    body: {
      deliveryAddress: deliveryAddress.trim(),
      customerPhone: customerPhone.trim(),
    },
  })

  return normalizeOrder(created, cart.restaurant.name)
}

export async function markOrderPaid(orderId, { signal } = {}) {
  if (USE_MOCK) {
    await mockDelay(220)
    const order = readMockOrders().find((candidate) => candidate.id === orderId)
    if (!order) throw mockError('Commande introuvable.', 404)
    const paid = { ...order, status: 'PAID', updatedAt: new Date().toISOString() }
    writeMockOrders(
      readMockOrders().map((candidate) => (candidate.id === orderId ? paid : candidate)),
    )
    return normalizeOrder(paid)
  }

  // Statut cible documenté. Si le backend actuel refuse encore PAID, on
  // retombe sur CONFIRMED qui est son équivalent de paiement.
  try {
    const paid = await apiRequest(
      `/api/v1/orders/${encodeURIComponent(orderId)}/status`,
      {
        method: 'PATCH',
        signal,
        body: { status: 'PAID' },
      },
    )
    return normalizeOrder(paid)
  } catch (error) {
    if (![400, 409, 422].includes(error?.status)) throw error
    const paid = await apiRequest(
      `/api/v1/orders/${encodeURIComponent(orderId)}/status`,
      {
        method: 'PATCH',
        signal,
        body: { status: 'CONFIRMED' },
      },
    )
    return normalizeOrder(paid)
  }
}

export async function getOrder(orderId, user, { signal } = {}) {
  if (!user?.userId) throw mockError('Connectez-vous pour accéder à cette commande.', 401)

  if (USE_MOCK) {
    await mockDelay(180)
    const order = readMockOrders().find(
      (candidate) =>
        candidate.id === orderId && String(candidate.customerId) === String(user.userId),
    )
    if (!order) throw mockError('Commande introuvable.', 404)
    return normalizeOrder(simulateOrderStatus(order))
  }

  const payload = await apiRequest(`/api/v1/orders/${encodeURIComponent(orderId)}`, {
    headers: customerHeaders(user.userId),
    signal,
  })
  return normalizeOrder(payload)
}

export async function getMyOrders(user, { signal } = {}) {
  if (!user?.userId) throw mockError('Connectez-vous pour voir vos commandes.', 401)

  if (USE_MOCK) {
    await mockDelay(240)
    return readMockOrders()
      .filter((order) => String(order.customerId) === String(user.userId))
      .map((order) => simulateOrderStatus(order))
      .map((order) => normalizeOrder(order))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  }

  const payload = await apiRequest('/api/v1/orders', {
    headers: customerHeaders(user.userId),
    signal,
  })
  if (!Array.isArray(payload)) {
    throw new Error('Format de réponse inattendu pour l’historique des commandes.')
  }
  return payload
    .map((order) => normalizeOrder(order))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
}
