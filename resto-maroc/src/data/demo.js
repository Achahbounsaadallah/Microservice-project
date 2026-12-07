// ---------------------------------------------------------------------------
// Données de démonstration — chargées uniquement quand VITE_USE_MOCK !== "false".
// Les photos proviennent d'Unsplash (licence Unsplash) et sont stockées dans
// /public/images pour que la démo fonctionne aussi hors ligne.
// ---------------------------------------------------------------------------

import { MEAL_PALETTES as PALETTES } from '../utils/presentation.js'

const R = {
  fes: '/images/resto-fes.jpg',
  marrakech: '/images/resto-marrakech.jpg',
  casablanca: '/images/resto-casa.jpg',
  rabat: '/images/resto-rabat.jpg',
}

export const demoRestaurants = [
  {
    id: 1,
    name: 'Dar Zitoun',
    nameAr: 'دار الزيتون',
    city: 'Fès',
    cityAr: 'فاس',
    address: '12 Derb Sidi Boujida, Fès el-Bali',
    addressAr: '12 درب سيدي بوجيدة، فاس البالي',
    phone: '+212 535 63 42 18',
    open: true,
    imageUrl: R.fes,
    cuisine: 'Cuisine fassie de maison',
    cuisineAr: 'مطبخ فاسي بيتي',
    tagline: 'Les recettes de la médina, préparées chaque matin.',
    taglineAr: 'وصفات المدينة العتيقة، تُحضّر كل صباح.',
    deliveryTime: '35–45 min',
    priceLevel: '80–140 DH',
  },
  {
    id: 2,
    name: 'Riad Atlas',
    nameAr: 'رياض أطلس',
    city: 'Marrakech',
    cityAr: 'مراكش',
    address: '27 Rue des Ksour, Médina, Marrakech',
    addressAr: '27 زنقة القصور، المدينة، مراكش',
    phone: '+212 524 38 91 07',
    open: true,
    imageUrl: R.marrakech,
    cuisine: 'Grillades & spécialités du Sud',
    cuisineAr: 'مشاوٍ وتخصصات الجنوب',
    tagline: 'Le feu de bois, les épices du souk, la table du riad.',
    taglineAr: 'نار الحطب، توابل السوق، ومائدة الرياض.',
    deliveryTime: '40–55 min',
    priceLevel: '95–160 DH',
  },
  {
    id: 3,
    name: 'Café Océan',
    nameAr: 'مقهى المحيط',
    city: 'Casablanca',
    cityAr: 'الدار البيضاء',
    address: '4 Boulevard de la Corniche, Casablanca',
    addressAr: '4 شارع الكورنيش، الدار البيضاء',
    phone: '+212 522 79 16 30',
    open: true,
    imageUrl: R.casablanca,
    cuisine: 'Poissons & saveurs de l’Atlantique',
    cuisineAr: 'أسماك ونكهات الأطلسي',
    tagline: 'La pêche du jour, du port à votre assiette.',
    taglineAr: 'صيد اليوم، من الميناء إلى طبقك.',
    deliveryTime: '30–40 min',
    priceLevel: '70–160 DH',
  },
  {
    id: 4,
    name: 'Dar Chams',
    nameAr: 'دار شمس',
    city: 'Rabat',
    cityAr: 'الرباط',
    address: '9 Rue Jirari, Hassan, Rabat',
    addressAr: '9 زنقة الجيراري، حسان، الرباط',
    phone: '+212 537 72 08 44',
    open: false,
    imageUrl: R.rabat,
    cuisine: 'Table d’hôtes & pâtisserie',
    cuisineAr: 'مائدة ضيافة وحلويات',
    tagline: 'La maison se prépare pour le service du soir.',
    taglineAr: 'الدار تستعد لخدمة المساء.',
    deliveryTime: '35–50 min',
    priceLevel: '60–120 DH',
  },
]

export const demoMeals = [
  {
    id: 1,
    restaurantId: 1,
    name: 'Tajine de poulet beldi',
    nameAr: 'طاجين الدجاج البلدي',
    description:
      'Poulet fermier, citron confit maison et olives violettes, mijotés lentement dans un tajine de terre.',
    descriptionAr:
      'دجاج بلدي، ليمون مصيّر منزلي وزيتون بنفسجي، يُطهى ببطء في طاجين فخاري.',
    price: 78,
    available: true,
    imageUrl: '/images/tagine.jpg',
    emoji: '🍲',
    theme: PALETTES.saffron,
    category: 'Signature',
  },
  {
    id: 2,
    restaurantId: 1,
    name: 'Couscous royal',
    nameAr: 'كسكس ملكي',
    description:
      'Semoule roulée à la main, agneau, poulet et merguez, avec sept légumes de saison.',
    descriptionAr:
      'كسكس مفتول باليد، لحم غنم، دجاج ومرقاز، مع سبع خضر موسمية.',
    price: 96,
    available: true,
    imageUrl: '/images/couscous.jpg',
    emoji: '🥘',
    theme: PALETTES.mint,
    category: 'Le vendredi',
  },
  {
    id: 3,
    restaurantId: 1,
    name: 'Pastilla au pigeon',
    nameAr: 'بسطيلة بالحمام',
    description:
      'Feuille de warqa croustillante, pigeon confit aux amandes, cannelle et sucre glace.',
    descriptionAr:
      'ورقة بسطيلة مقرمشة، حمام مطهو باللوز، قرفة وسكر ناعم.',
    price: 112,
    available: true,
    imageUrl: '/images/pastilla.jpg',
    emoji: '🥮',
    theme: PALETTES.terracotta,
    category: 'La grande table',
  },
  {
    id: 4,
    restaurantId: 1,
    name: 'Harira de la médina',
    nameAr: 'حريرة المدينة',
    description:
      'Soupe de tomates, lentilles et pois chiches, parfumée au gingembre et à la coriandre fraîche.',
    descriptionAr:
      'شوربة طماطم وعدس وحمص، معطرة بالزنجبيل والكزبرة الطازجة.',
    price: 32,
    available: true,
    imageUrl: '/images/harira2.jpg',
    emoji: '🥣',
    theme: PALETTES.rose,
    category: 'Pour commencer',
  },
  {
    id: 5,
    restaurantId: 1,
    name: 'Thé à la menthe',
    nameAr: 'أتاي بالنعناع',
    description:
      'Thé vert à la menthe fraîche, versé de haut. Servi avec une amande grillée.',
    descriptionAr:
      'شاي أخضر بالنعناع الطازج، يُصب من علو. يُقدّم مع لوز محمّص.',
    price: 18,
    available: false,
    imageUrl: '/images/tea.jpg',
    emoji: '🫖',
    theme: PALETTES.olive,
    category: 'La pause',
  },

  {
    id: 6,
    restaurantId: 2,
    name: 'Méchoui d’agneau',
    nameAr: 'مشوي الغنم',
    description:
      'Épaule d’agneau rôtie au feu de bois, cumin, fleur de sel et oignons confits.',
    descriptionAr:
      'كتف غنم مشوي على الحطب، كمون، ملح مُعتّق وبصل مكرمل.',
    price: 132,
    available: true,
    imageUrl: '/images/mechoui.jpg',
    emoji: '🍖',
    theme: PALETTES.terracotta,
    category: 'Feu de bois',
  },
  {
    id: 7,
    restaurantId: 2,
    name: 'Tanjia marrakchie',
    nameAr: 'طنجية مراكشية',
    description:
      'Bœuf confit en jarre, citron, ail et safran, mijoté pendant six heures.',
    descriptionAr:
      'لحم بقري مطهو في طنجية، ليمون، ثوم وزعفران، على نار هادئة ست ساعات.',
    price: 108,
    available: true,
    imageUrl: '/images/tanjia.jpg',
    emoji: '🍲',
    theme: PALETTES.olive,
    category: 'Signature',
  },
  {
    id: 8,
    restaurantId: 2,
    name: 'Zaalouk fumé',
    nameAr: 'زعلوك مدخن',
    description:
      'Aubergines fumées, tomates mûres, ail et paprika. À partager avec du pain maison.',
    descriptionAr:
      'باذنجان مدخن، طماطم ناضجة، ثوم وبابريكا. تُشارك مع خبز الدار.',
    price: 42,
    available: true,
    imageUrl: '/images/zaalouk.jpg',
    emoji: '🍆',
    theme: PALETTES.majorelle,
    category: 'À partager',
  },
  {
    id: 9,
    restaurantId: 2,
    name: 'Brochettes de kefta',
    nameAr: 'بروشيت كفتة',
    description:
      'Kefta d’agneau aux herbes, grillée sur braises, servie avec pain msemen.',
    descriptionAr:
      'كفتة غنم بالأعشاب، مشوية على الجمر، تُقدّم مع مسمن.',
    price: 68,
    available: true,
    imageUrl: '/images/brochettes.jpg',
    emoji: '🍢',
    theme: PALETTES.saffron,
    category: 'Feu de bois',
  },
  {
    id: 10,
    restaurantId: 2,
    name: 'Orange à la cannelle',
    nameAr: 'برتقال بالقرفة',
    description:
      'Oranges de la région, cannelle de Ceylan et quelques feuilles de menthe.',
    descriptionAr:
      'برتقال محلي، قرفة سيلانية وبعض أوراق النعناع.',
    price: 26,
    available: true,
    imageUrl: '/images/orange.jpg',
    emoji: '🍊',
    theme: PALETTES.mint,
    category: 'Douceur',
  },

  {
    id: 11,
    restaurantId: 3,
    name: 'Pastilla aux fruits de mer',
    nameAr: 'بسطيلة بفواكه البحر',
    description:
      'Crevettes, calamars et vermicelles dans une feuille croustillante, touche de chermoula.',
    descriptionAr:
      'قمرون، حبار وشعرية داخل ورقة مقرمشة، بلمسة شرمولة.',
    price: 118,
    available: true,
    imageUrl: '/images/seafood.jpg',
    emoji: '🦐',
    theme: PALETTES.majorelle,
    category: 'L’Atlantique',
  },
  {
    id: 12,
    restaurantId: 3,
    name: 'Poisson chermoula',
    nameAr: 'سمك بالشرمولة',
    description:
      'Poisson du jour mariné aux herbes et au citron, grillé au charbon, légumes croquants.',
    descriptionAr:
      'سمك اليوم متبل بالأعشاب والليمون، مشوي على الفحم مع خضر مقرمشة.',
    price: 98,
    available: true,
    imageUrl: '/images/fish.jpg',
    emoji: '🐟',
    theme: PALETTES.mint,
    category: 'L’Atlantique',
  },
  {
    id: 13,
    restaurantId: 3,
    name: 'Briouates aux crevettes',
    nameAr: 'بريوات بالقمرون',
    description:
      'Six triangles croustillants, crevettes et fromage frais, sauce harissa douce.',
    descriptionAr:
      'ستة مثلثات مقرمشة، قمرون وجبن طازج، مع صلصة هريسة خفيفة.',
    price: 48,
    available: true,
    imageUrl: '/images/briouates.jpg',
    emoji: '🥟',
    theme: PALETTES.terracotta,
    category: 'À partager',
  },
  {
    id: 14,
    restaurantId: 3,
    name: 'Chebakia',
    nameAr: 'شباكية',
    description:
      'Fleur de pâte au miel, sésame grillé et eau de fleur d’oranger.',
    descriptionAr:
      'حلوى بالعسل، سمسم محمّص وماء الزهر.',
    price: 34,
    available: false,
    imageUrl: '/images/chebakia.jpg',
    emoji: '🍯',
    theme: PALETTES.rose,
    category: 'Douceur',
  },
]

// Le restaurant Dar Chams est volontairement fermé dans la démo. Ses plats ne
// sont donc pas nécessaires ; cette fonctionnalité reste utile aux tests.
export function getDemoMealsForRestaurant(restaurantId) {
  return demoMeals.filter((meal) => String(meal.restaurantId) === String(restaurantId))
}
