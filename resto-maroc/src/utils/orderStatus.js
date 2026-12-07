// Correspondance entre le contrat de commande cible et les statuts exposés par
// le product-catalog-service actuel. L'interface ne manipule que les cinq
// statuts cibles : CREATED, PAID, PREPARING, OUT_FOR_DELIVERY, DELIVERED.
const RAW_TO_NORMALIZED = {
  CREATED: 'CREATED',
  PENDING: 'CREATED',
  PAID: 'PAID',
  CONFIRMED: 'PAID',
  PREPARING: 'PREPARING',
  OUT_FOR_DELIVERY: 'OUT_FOR_DELIVERY',
  READY_FOR_PICKUP: 'OUT_FOR_DELIVERY',
  DELIVERED: 'DELIVERED',
  COMPLETED: 'DELIVERED',
  CANCELLED: 'CANCELLED',
  CANCELED: 'CANCELLED',
}

export const ORDER_STEPS = [
  'CREATED',
  'PAID',
  'PREPARING',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
]

// Statuts à envoyer si le backend cible accepte directement les nouveaux
// statuts. Le fallback historique est utilisé dans api/catalog.js.
export const CANONICAL_TO_BACKEND_STATUS = {
  PAID: 'PAID',
  PREPARING: 'PREPARING',
  OUT_FOR_DELIVERY: 'OUT_FOR_DELIVERY',
  DELIVERED: 'DELIVERED',
}

export const LEGACY_TO_BACKEND_STATUS = {
  PAID: 'CONFIRMED',
  PREPARING: 'PREPARING',
  OUT_FOR_DELIVERY: 'READY_FOR_PICKUP',
  DELIVERED: 'COMPLETED',
}

export function normalizeStatus(status) {
  if (!status) return 'CREATED'
  return RAW_TO_NORMALIZED[String(status).toUpperCase()] || 'CREATED'
}

export function statusIndex(status) {
  return ORDER_STEPS.indexOf(normalizeStatus(status))
}

export function isCancelled(status) {
  return normalizeStatus(status) === 'CANCELLED'
}

export function isFinal(status) {
  const normalized = normalizeStatus(status)
  return normalized === 'DELIVERED' || normalized === 'CANCELLED'
}

// Statuts bruts acceptés lors de la simulation de paiement (le backend actuel
// ne possède pas d'endpoint de paiement séparé).
export function isPaidStatus(status) {
  const normalized = normalizeStatus(status)
  return normalized === 'PAID' || statusIndex(normalized) > statusIndex('PAID')
}
