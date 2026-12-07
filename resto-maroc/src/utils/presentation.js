// Palettes et petits enrichissements visuels.
// Le backend ne fournit pas encore de thème par plat : les cartes réelles
// reçoivent donc une palette stable, dérivée de leur identifiant.

export const MEAL_PALETTES = {
  saffron: {
    bg: '#E8C57E',
    soft: '#FAF1DD',
    deep: '#AD781C',
    ink: '#2C2008',
    accent: '#74500C',
    plate: '#FDF8EE',
  },
  mint: {
    bg: '#BCD6C6',
    soft: '#EFF6F1',
    deep: '#507A63',
    ink: '#132E23',
    accent: '#2D5C47',
    plate: '#F7FBF8',
  },
  majorelle: {
    bg: '#C4CEE9',
    soft: '#F0F2F9',
    deep: '#4A5FA6',
    ink: '#171D38',
    accent: '#31478D',
    plate: '#F9FAFD',
  },
  terracotta: {
    bg: '#E4B69A',
    soft: '#FAEDE4',
    deep: '#AE6037',
    ink: '#32170B',
    accent: '#853D1D',
    plate: '#FFF9F5',
  },
  rose: {
    bg: '#E3C4C8',
    soft: '#F9EEF0',
    deep: '#A45E68',
    ink: '#341A1E',
    accent: '#7E3943',
    plate: '#FFF9FA',
  },
  olive: {
    bg: '#CED2A7',
    soft: '#F5F5E8',
    deep: '#7A8044',
    ink: '#27280F',
    accent: '#535A23',
    plate: '#FBFBF2',
  },
}

const PALETTE_ORDER = [
  'saffron',
  'mint',
  'majorelle',
  'terracotta',
  'rose',
  'olive',
]

// Les photos de démonstration sont servies localement dans /public/images :
// le mode connecté reste illustré même hors ligne et sans dépendance à un CDN.
// Les autres plats restent sur le fallback illustré.
const MEAL_IMAGE_RULES = [
  {
    keywords: ['pastilla', 'bastilla'],
    image: '/images/pastilla.jpg',
  },
  {
    keywords: ['tanjia', 'tangia'],
    image: '/images/tanjia.jpg',
  },
  {
    keywords: ['mechoui', 'méchoui'],
    image: '/images/mechoui.jpg',
  },
  {
    keywords: ['couscous'],
    image: '/images/couscous.jpg',
  },
  {
    keywords: ['chebakia', 'chebbakiyya'],
    image: '/images/chebakia.jpg',
  },
  {
    keywords: ['harira'],
    image: '/images/harira.jpg',
  },
  {
    keywords: ['thé à la menthe', 'the a la menthe', 'atay', 'moroccan mint tea', 'menthe'],
    image: '/images/tea.jpg',
  },
  {
    keywords: ['tajine', 'tagine'],
    image: '/images/tagine.jpg',
  },
  {
    keywords: ['zaalouk', 'zâalouk'],
    image: '/images/zaalouk.jpg',
  },
  {
    keywords: ['brochette', 'kefta'],
    image: '/images/brochettes.jpg',
  },
  {
    keywords: ['fruits de mer', 'seafood', 'crevette'],
    image: '/images/seafood.jpg',
  },
  {
    keywords: ['poisson', 'fish'],
    image: '/images/fish.jpg',
  },
  {
    keywords: ['briouate', 'briouat'],
    image: '/images/briouates.jpg',
  },
  {
    keywords: ['orange'],
    image: '/images/orange.jpg',
  },
]

const EMOJI_RULES = [
  [['tajine', 'طاجين'], '🍲'],
  [['couscous', 'كسكس'], '🥘'],
  [['pastilla', 'بسطيلة'], '🥮'],
  [['harira', 'حريرة', 'soupe', 'شوربة'], '🥣'],
  [['thé', 'tea', 'أتاي', 'شاي'], '🫖'],
  [['méchoui', 'مشوي'], '🍖'],
  [['tanjia', 'طنجية'], '🍲'],
  [['zaalouk', 'زعلوك', 'aubergine'], '🍆'],
  [['brochette', 'kefta', 'بروشيت', 'كفتة'], '🍢'],
  [['orange', 'برتقال'], '🍊'],
  [['crevette', 'seafood', 'قمرون'], '🦐'],
  [['poisson', 'fish', 'سمك'], '🐟'],
  [['briouate', 'بريوات'], '🥟'],
  [['chebakia', 'شباكية', 'miel'], '🍯'],
  [['salade', 'سلطة'], '🥗'],
  [['poulet', 'دجاج'], '🍗'],
]

function stableHash(value) {
  const input = String(value ?? '')
  let hash = 0
  for (let index = 0; index < input.length; index += 1) {
    hash = (hash * 31 + input.charCodeAt(index)) >>> 0
  }
  return hash
}

export function getThemeForMeal(meal) {
  if (meal?.theme?.bg) return meal.theme
  return MEAL_PALETTES[PALETTE_ORDER[stableHash(meal?.id) % PALETTE_ORDER.length]]
}

export function getEmojiForMeal(meal) {
  if (meal?.emoji) return meal.emoji
  const text = `${meal?.name || ''} ${meal?.description || ''}`.toLowerCase()
  const match = EMOJI_RULES.find(([keywords]) =>
    keywords.some((keyword) => text.includes(keyword.toLowerCase())),
  )
  return match?.[1] || '🍽️'
}

export function getFallbackMealImage(meal) {
  const text = `${meal?.name || ''} ${meal?.description || ''}`
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

  const matchingRule = MEAL_IMAGE_RULES.find(({ keywords }) =>
    keywords.some((keyword) =>
      text.includes(
        keyword
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .toLowerCase(),
      ),
    ),
  )

  return matchingRule?.image || ''
}

export const RESTAURANT_FALLBACK_IMAGES = [
  '/images/resto-fes.jpg',
  '/images/resto-marrakech.jpg',
  '/images/resto-casa.jpg',
  '/images/resto-rabat.jpg',
]

export function getFallbackRestaurantImage(restaurant) {
  return RESTAURANT_FALLBACK_IMAGES[
    stableHash(restaurant?.id) % RESTAURANT_FALLBACK_IMAGES.length
  ]
}

export function isTransparentPng(url = '') {
  return /\.png(?:[?#].*)?$/i.test(url)
}
