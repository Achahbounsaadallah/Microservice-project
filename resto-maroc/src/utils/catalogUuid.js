// ---------------------------------------------------------------------------
// Contrat de compatibilité du catalogue.
// Le product-catalog-service historique attend des UUID déterministes pour les
// identifiants SQL du restaurant-service :
//   SQL id 1 -> 00000000-0000-0000-0000-000000000001
// Cette conversion est utilisée pour tous les appels au catalogue.
// ---------------------------------------------------------------------------

const NUMERIC_CATALOG_RE =
  /^00000000-0000-0000-0000-(\d{12})$/i
const ANY_UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5]?[0-9a-f]{3}-[89ab]?[0-9a-f]{3}-[0-9a-f]{12}$/i

export function toCatalogUuid(id) {
  if (id === null || id === undefined || id === '') {
    throw new TypeError('toCatalogUuid : identifiant manquant')
  }

  if (typeof id === 'string' && NUMERIC_CATALOG_RE.test(id)) {
    return id.toLowerCase()
  }

  if (typeof id === 'string' && ANY_UUID_RE.test(id)) {
    return id.toLowerCase()
  }

  const numeric = String(id)
  if (!/^\d+$/.test(numeric)) {
    throw new TypeError(`toCatalogUuid : identifiant non numérique « ${id} »`)
  }

  return `00000000-0000-0000-0000-${numeric.padStart(12, '0')}`
}

export function fromCatalogUuid(uuid) {
  if (typeof uuid !== 'string') return null
  const match = uuid.match(NUMERIC_CATALOG_RE)
  if (!match) return null

  const asNumber = Number(match[1])
  return Number.isSafeInteger(asNumber) ? asNumber : match[1]
}

export function isCatalogUuid(value) {
  return typeof value === 'string' && NUMERIC_CATALOG_RE.test(value)
}
