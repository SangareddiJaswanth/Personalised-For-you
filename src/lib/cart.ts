'use client'

import { CartItem, Product } from '@/types'

const CART_STORAGE_KEY = 'sproutly-cart'
const COUPON_STORAGE_KEY = 'sproutly-coupon'

export function getCart(): CartItem[] {
  if (typeof window === 'undefined') return []

  try {
    const cart = localStorage.getItem(CART_STORAGE_KEY)
    return cart ? JSON.parse(cart) : []
  } catch (error) {
    console.error('Error loading cart:', error)
    return []
  }
}

export function saveCart(cart: CartItem[]): void {
  if (typeof window === 'undefined') return

  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart))
    // Dispatch custom event to notify cart updates
    window.dispatchEvent(new Event('cartUpdated'))
  } catch (error) {
    console.error('Error saving cart:', error)
  }
}

export function addToCart(product: Product, customization?: any): void {
  const cart = getCart()
  const existingItemIndex = cart.findIndex(
    item => item.product.id === product.id &&
    JSON.stringify(item.customization) === JSON.stringify(customization)
  )

  if (existingItemIndex > -1) {
    cart[existingItemIndex].quantity += 1
  } else {
    cart.push({
      product,
      quantity: 1,
      customization
    })
  }

  saveCart(cart)

  // Dispatch custom event to update cart count in header
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('cartUpdated'))
  }
}

export function removeFromCart(productId: number, customization?: any): void {
  const cart = getCart()
  const filteredCart = cart.filter(
    item => !(item.product.id === productId &&
    JSON.stringify(item.customization) === JSON.stringify(customization))
  )
  saveCart(filteredCart)
}

export function updateQuantity(productId: number, quantity: number, customization?: any): void {
  const cart = getCart()
  const itemIndex = cart.findIndex(
    item => item.product.id === productId &&
    JSON.stringify(item.customization) === JSON.stringify(customization)
  )

  if (itemIndex > -1) {
    if (quantity <= 0) {
      cart.splice(itemIndex, 1)
    } else {
      cart[itemIndex].quantity = quantity
    }
    saveCart(cart)
  }
}

export function clearCart(): void {
  saveCart([])
}

export function getCartTotal(): number {
  const cart = getCart()
  return cart.reduce((total, item) => total + (item.product.selling_price * item.quantity), 0)
}

export function getCartItemCount(): number {
  const cart = getCart()
  return cart.reduce((total, item) => total + item.quantity, 0)
}

// Coupon functions
export async function applyCoupon(code: string): Promise<{ success: boolean; discount?: number; message?: string }> {
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      return { success: false, message: 'Please login to apply coupons' }
    }

    const cartTotal = getCartTotal()
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/coupons/validate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        code: code.toUpperCase(),
        cartTotal,
        userId: JSON.parse(localStorage.getItem('user') || '{}')._id
      })
    })

    const data = await response.json()

    if (data.success) {
      if (typeof window !== 'undefined') {
        localStorage.setItem(COUPON_STORAGE_KEY, JSON.stringify({
          code: data.data.coupon.code,
          discount: data.data.discountAmount,
          discountType: data.data.coupon.discountType,
          discountValue: data.data.coupon.discountValue,
          description: data.data.coupon.description
        }))
      }
      return { success: true, discount: data.data.discountAmount }
    } else {
      return { success: false, message: data.message }
    }
  } catch (error) {
    console.error('Error applying coupon:', error)
    return { success: false, message: 'Failed to apply coupon. Please try again.' }
  }
}

export function removeCoupon(): void {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(COUPON_STORAGE_KEY)
  }
}

export function getAppliedCoupon(): { code: string; discount: number; discountType?: string; discountValue?: number; description?: string } | null {
  if (typeof window === 'undefined') return null

  try {
    const coupon = localStorage.getItem(COUPON_STORAGE_KEY)
    return coupon ? JSON.parse(coupon) : null
  } catch (error) {
    console.error('Error loading coupon:', error)
    return null
  }
}

// Enhanced cart total with discounts and shipping
export function getCartTotalWithDiscount(): { subtotal: number; discount: number; shipping: number; total: number } {
  const cart = getCart()
  const subtotal = cart.reduce((total, item) => total + (item.product.selling_price * item.quantity), 0)
  const coupon = getAppliedCoupon()
  let discount = 0

  if (coupon) {
    if (coupon.discountType === 'percentage') {
      discount = (subtotal * (coupon.discountValue || 0)) / 100
    } else {
      discount = coupon.discount
    }
  }

  // Calculate shipping: Free if subtotal >= 999, otherwise ₹50
  const shipping = subtotal >= 999 ? 0 : 50

  const total = Math.max(0, subtotal - discount + shipping)

  return { subtotal, discount, shipping, total }
}