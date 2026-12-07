import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { readJSON, writeJSON, STORAGE_KEYS } from '../utils/storage.js'

const CartContext = createContext(null)
const MAX_QUANTITY = 20
const DELIVERY_FEE = 10

const EMPTY_CART = {
  restaurant: null,
  items: [],
  updatedAt: null,
}

function sanitizeCart(value) {
  if (!value || !value.restaurant || !Array.isArray(value.items)) return EMPTY_CART
  return {
    restaurant: value.restaurant,
    items: value.items
      .filter((item) => item && item.id !== undefined && item.name)
      .map((item) => ({
        ...item,
        quantity: Math.min(MAX_QUANTITY, Math.max(1, Number(item.quantity) || 1)),
        price: Number(item.price) || 0,
      })),
    updatedAt: value.updatedAt || null,
  }
}

function cartRestaurant(restaurant) {
  return {
    id: restaurant.id,
    name: restaurant.name,
    nameAr: restaurant.nameAr || '',
    city: restaurant.city || '',
    cityAr: restaurant.cityAr || '',
    address: restaurant.address || '',
    phone: restaurant.phone || '',
    imageUrl: restaurant.imageUrl || '',
    open: restaurant.open,
    deliveryTime: restaurant.deliveryTime || '',
  }
}

function mealSnapshot(meal) {
  return {
    id: meal.id,
    name: meal.name,
    nameAr: meal.nameAr || '',
    price: Number(meal.price) || 0,
    imageUrl: meal.imageUrl || '',
    emoji: meal.emoji || '🍽️',
  }
}

export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => sanitizeCart(readJSON(STORAGE_KEYS.cart, null)))
  const cartRef = useRef(cart)

  useEffect(() => {
    cartRef.current = cart
    writeJSON(STORAGE_KEYS.cart, cart)
  }, [cart])

  const addItem = useCallback((meal, restaurant, quantity = 1) => {
    if (!restaurant?.open) {
      throw new Error('Ce restaurant est fermé.')
    }

    const current = cartRef.current
    if (
      current.restaurant &&
      String(current.restaurant.id) !== String(restaurant.id) &&
      current.items.length > 0
    ) {
      const conflict = new Error('CART_RESTAURANT_CONFLICT')
      conflict.code = 'CART_RESTAURANT_CONFLICT'
      throw conflict
    }

    setCart((latest) => {
      const base = latest.restaurant ? latest : EMPTY_CART
      const existing = base.items.find((item) => String(item.id) === String(meal.id))
      const safeQuantity = Math.min(MAX_QUANTITY, Math.max(1, Number(quantity) || 1))

      const items = existing
        ? base.items.map((item) =>
            String(item.id) === String(meal.id)
              ? { ...item, quantity: Math.min(MAX_QUANTITY, item.quantity + safeQuantity) }
              : item,
          )
        : [...base.items, { ...mealSnapshot(meal), quantity: safeQuantity }]

      return {
        restaurant: cartRestaurant(restaurant),
        items,
        updatedAt: new Date().toISOString(),
      }
    })
  }, [])

  const startNewCart = useCallback((meal, restaurant, quantity = 1) => {
    const safeQuantity = Math.min(MAX_QUANTITY, Math.max(1, Number(quantity) || 1))
    setCart({
      restaurant: cartRestaurant(restaurant),
      items: [{ ...mealSnapshot(meal), quantity: safeQuantity }],
      updatedAt: new Date().toISOString(),
    })
  }, [])

  const increment = useCallback((mealId) => {
    setCart((current) => ({
      ...current,
      items: current.items.map((item) =>
        String(item.id) === String(mealId)
          ? { ...item, quantity: Math.min(MAX_QUANTITY, item.quantity + 1) }
          : item,
      ),
      updatedAt: new Date().toISOString(),
    }))
  }, [])

  const decrement = useCallback((mealId) => {
    setCart((current) => ({
      ...current,
      items: current.items
        .map((item) =>
          String(item.id) === String(mealId)
            ? { ...item, quantity: item.quantity - 1 }
            : item,
        )
        .filter((item) => item.quantity > 0),
      updatedAt: new Date().toISOString(),
    }))
  }, [])

  const removeItem = useCallback((mealId) => {
    setCart((current) => {
      const items = current.items.filter((item) => String(item.id) !== String(mealId))
      return {
        restaurant: items.length > 0 ? current.restaurant : null,
        items,
        updatedAt: new Date().toISOString(),
      }
    })
  }, [])

  const clearCart = useCallback(() => {
    setCart({ ...EMPTY_CART, updatedAt: new Date().toISOString() })
  }, [])

  const itemCount = useMemo(
    () => cart.items.reduce((sum, item) => sum + item.quantity, 0),
    [cart.items],
  )
  const subtotal = useMemo(
    () => cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart.items],
  )
  const deliveryFee = cart.items.length > 0 ? DELIVERY_FEE : 0
  const total = subtotal + deliveryFee

  const value = useMemo(
    () => ({
      cart,
      restaurant: cart.restaurant,
      items: cart.items,
      itemCount,
      subtotal,
      deliveryFee,
      total,
      addItem,
      startNewCart,
      increment,
      decrement,
      removeItem,
      clearCart,
      maxQuantity: MAX_QUANTITY,
    }),
    [
      cart,
      itemCount,
      subtotal,
      deliveryFee,
      total,
      addItem,
      startNewCart,
      increment,
      decrement,
      removeItem,
      clearCart,
    ],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart doit être utilisé dans CartProvider.')
  return context
}
