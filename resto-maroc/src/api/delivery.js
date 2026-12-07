// Service de livraison via la gateway :
// GET /api/deliveries            (liste filtrable côté client en attendant
//                                 une recherche par commande)
// GET /api/drivers/{driverId}     (nom et téléphone du livreur)
//
// Le contrat cible devra exposer une recherche par UUID de commande. Le
// backend actuel utilise un orderId numérique : l'adaptateur ne fabrique jamais
// de livreur en mode connecté, il renvoie null si l'information manque.
import { apiRequest, mockDelay, USE_MOCK } from './client.js'

const MOCK_DRIVER = {
  id: 7,
  name: 'Yassine El Amrani',
  phone: '+212 6 61 24 58 90',
}

export async function getDeliveryForOrder(orderId, orderStatus, { signal } = {}) {
  if (USE_MOCK) {
    await mockDelay(150)
    if (!['OUT_FOR_DELIVERY', 'DELIVERED'].includes(orderStatus)) return null
    return {
      id: 'demo-delivery-1',
      orderId,
      status: orderStatus === 'DELIVERED' ? 'DELIVERED' : 'PICKED_UP',
      driver: MOCK_DRIVER,
    }
  }

  const deliveries = await apiRequest('/api/deliveries', { signal })
  if (!Array.isArray(deliveries)) return null

  const delivery = deliveries.find((candidate) => {
    const rawOrderId =
      candidate?.orderId ?? candidate?.orderUuid ?? candidate?.order?.id
    return String(rawOrderId) === String(orderId)
  })
  if (!delivery) return null

  let driver = delivery.driver || null
  const driverId = delivery.driverId ?? delivery.driver?.id

  if (!driver && driverId !== undefined && driverId !== null) {
    try {
      driver = await apiRequest(`/api/drivers/${encodeURIComponent(driverId)}`, {
        signal,
      })
    } catch {
      driver = null
    }
  }

  return {
    ...delivery,
    driver: driver
      ? {
          id: driver.id ?? driverId,
          name: driver.name || '',
          phone: driver.phone || '',
        }
      : null,
  }
}
