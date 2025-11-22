'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Minus, Plus, Trash2, Tag, X } from 'lucide-react'
import { useState, useEffect, useCallback } from 'react'
import {
  getCart,
  updateQuantity,
  removeFromCart,
  getCartTotalWithDiscount,
  applyCoupon,
  removeCoupon,
  getAppliedCoupon
} from '@/lib/cart'
import { CartItem } from '@/types'

export default function CartPage() {
  const [cart, setCart] = useState<CartItem[]>([])
  const [couponCode, setCouponCode] = useState('')
  const [couponMessage, setCouponMessage] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null)

  const refreshCart = useCallback(() => {
    setCart(getCart())
    setAppliedCoupon(getAppliedCoupon())
  }, [])

  useEffect(() => {
    refreshCart()
  }, [refreshCart])

  const handleQuantityChange = (productId: number, newQuantity: number, customization?: any) => {
    if (newQuantity < 1) return
    updateQuantity(productId, newQuantity, customization)
    refreshCart()
  }

  const handleRemoveItem = (productId: number, customization?: any) => {
    removeFromCart(productId, customization)
    refreshCart()
  }

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return

    try {
      const result = await applyCoupon(couponCode.trim())
      if (result.success) {
        refreshCart()
        setCouponMessage(`Coupon applied! ₹${result.discount} off`)
        setCouponCode('')
      } else {
        setCouponMessage(result.message || 'Invalid coupon code')
      }
    } catch {
      setCouponMessage('Failed to apply coupon. Please try again.')
    }
  }

  const handleRemoveCoupon = () => {
    removeCoupon()
    refreshCart()
    setCouponMessage('')
  }

  const { subtotal, discount, shipping, total } = getCartTotalWithDiscount()

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 py-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="mb-8">
            <div className="text-6xl mb-4">🛒</div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Your Cart is Empty</h1>
            <p className="text-gray-600 text-lg mb-8">Add some magical personalized gifts! ✨</p>
          </div>
          <Link
            href="/collections"
            className="inline-flex items-center bg-pink-600 text-white px-8 py-4 rounded-full hover:bg-pink-700 transition-all duration-200 transform hover:scale-105 shadow-lg"
          >
            <span className="mr-2">🎁</span>
            Browse Collections
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 py-12">
      <div className="max-w-7xl mx-auto px-4">
        <h1 className="text-4xl font-bold text-gray-900 text-center mb-2">🛒 Your Magical Cart</h1>
        <p className="text-gray-600 text-center mb-8">Review your personalized gifts</p>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* CART ITEMS */}
          <div className="lg:col-span-2 space-y-4">
            {cart.map((item, index) => (
              <div
                key={`${item.product.id}-${index}`}
                className="bg-white rounded-xl shadow-lg p-4 sm:p-6 border border-pink-100 hover:shadow-xl transition-shadow"
              >
                <div className="flex flex-col sm:flex-row gap-4">

                  {/* Image */}
                  <div className="relative h-32 w-32 sm:h-24 sm:w-24 flex-shrink-0 mx-auto sm:mx-0">
                    <Image
                      src={item.product.image}
                      alt={item.product.display_name}
                      fill
                      className="object-cover rounded-lg border border-gray-200"
                    />
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">{item.product.display_name}</h3>
                    <p className="text-sm text-gray-600 mb-3">{item.product.tail_name}</p>

                    {item.customization?.childName && (
                      <div className="mb-3 space-y-2 bg-pink-50 p-3 rounded-lg border border-pink-100">
                        <p className="text-sm text-pink-700 font-medium">
                          🎨 Customized for: {item.customization.childName}
                        </p>
                        {item.customization.childPhoto && (
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full overflow-hidden border-2 border-pink-300">
                              <Image
                                src={item.customization.childPhoto}
                                alt="Child Photo"
                                width={32}
                                height={32}
                                className="object-cover"
                              />
                            </div>
                            <span className="text-xs text-gray-600">Photo added</span>
                          </div>
                        )}
                        {item.customization.selectedStyle && (
                          <p className="text-xs text-gray-600">
                            Style: <span className="font-medium">{item.customization.selectedStyle}</span>
                          </p>
                        )}
                      </div>
                    )}

                    {/* Quantity + Price */}
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleQuantityChange(item.product.id, item.quantity - 1, item.customization)}
                          disabled={item.quantity <= 1}
                          className="p-2 border border-gray-300 rounded-lg hover:bg-gray-100 bg-white text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                          <Minus className="w-4 h-4" />
                        </button>

                        <span className="px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-900 font-medium min-w-[60px] text-center">
                          {item.quantity}
                        </span>

                        <button
                          onClick={() => handleQuantityChange(item.product.id, item.quantity + 1, item.customization)}
                          className="p-2 border border-gray-300 rounded-lg hover:bg-gray-100 bg-white text-gray-700 transition-colors"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-4">
                        <span className="text-xl font-bold text-gray-900">
                          ₹{(item.product.selling_price * item.quantity).toLocaleString('en-IN')}
                        </span>
                        <button
                          onClick={() => handleRemoveItem(item.product.id, item.customization)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-200"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>

                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* SUMMARY */}
          <div className="bg-white rounded-xl shadow-lg p-6 h-fit border border-pink-100 sticky top-4">

            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <span>🧾</span>
              <span>Order Summary</span>
            </h2>

            {/* COUPON */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Have a coupon? 🎟️
              </label>

              {appliedCoupon ? (
                <div className="flex items-start justify-between bg-green-50 border-2 border-green-300 rounded-lg p-4 mb-2">
                  <div className="flex items-start gap-3">
                    <Tag className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <span className="text-sm font-bold text-green-900 uppercase">{appliedCoupon.code}</span>
                      {appliedCoupon.description && (
                        <p className="text-xs text-green-700 mt-1">{appliedCoupon.description}</p>
                      )}
                      <p className="text-xs text-green-800 font-semibold mt-1">
                        {appliedCoupon.discountType === 'percentage'
                          ? `${appliedCoupon.discountValue}% off`
                          : `₹${appliedCoupon.discount} off`}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={handleRemoveCoupon}
                    className="text-green-700 hover:text-green-900 hover:bg-green-100 p-1 rounded transition-colors"
                    aria-label="Remove coupon"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    onKeyDown={(e) => e.key === 'Enter' && handleApplyCoupon()}
                    placeholder="ENTER CODE"
                    className="flex-1 px-4 py-2.5 border-2 border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-pink-500 focus:border-pink-500 text-gray-900 placeholder:text-gray-400 font-medium uppercase outline-none transition-all"
                  />

                  <button
                    onClick={handleApplyCoupon}
                    disabled={!couponCode.trim()}
                    className="px-5 py-2.5 bg-pink-600 text-white rounded-lg hover:bg-pink-700 font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Apply
                  </button>
                </div>
              )}

              {couponMessage && (
                <p className={`text-sm mt-2 font-medium ${appliedCoupon ? 'text-green-700' : 'text-red-600'}`}>
                  {couponMessage}
                </p>
              )}
            </div>

            {/* PRICE BLOCK */}
            <div className="space-y-3 mb-6 pb-6 border-b border-gray-200">
              <div className="flex justify-between text-gray-700">
                <span className="text-sm">Price ({cart.reduce((sum, item) => sum + item.quantity, 0)} items)</span>
                <span className="font-semibold text-gray-900">₹{subtotal.toLocaleString('en-IN')}</span>
              </div>

              {discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span className="text-sm">Discount ({appliedCoupon?.code})</span>
                  <span className="font-semibold">-₹{discount.toLocaleString('en-IN')}</span>
                </div>
              )}

              <div className="flex justify-between text-gray-700">
                <span className="text-sm">Delivery Charges</span>
                <span className="font-semibold">
                  {shipping === 0 ? (
                    <span className="text-green-600 font-bold">FREE</span>
                  ) : (
                    <span className="text-gray-900">₹{shipping}</span>
                  )}
                </span>
              </div>

              {subtotal < 999 && (
                <div className="text-xs text-blue-700 bg-blue-50 p-3 rounded-lg border border-blue-200 font-medium">
                  💡 Add items worth ₹{(999 - subtotal).toLocaleString('en-IN')} more for FREE delivery
                </div>
              )}
            </div>

            {/* TOTAL */}
            <div className="mb-6">
              <div className="flex justify-between items-center">
                <span className="text-lg font-bold text-gray-900">Total Amount</span>
                <span className="text-2xl font-bold text-pink-600">₹{total.toLocaleString('en-IN')}</span>
              </div>

              {subtotal >= 999 && (
                <div className="text-sm text-green-600 mt-2 font-medium bg-green-50 p-2 rounded-lg border border-green-200">
                  🎉 You saved ₹50 on delivery!
                </div>
              )}
            </div>

            <Link
              href="/checkout"
              className="block w-full bg-pink-600 text-white py-3.5 px-6 rounded-lg hover:bg-pink-700 text-center font-bold text-lg transition-colors shadow-md hover:shadow-lg"
            >
              Proceed to Checkout 🛍️
            </Link>

            <Link
              href="/collections"
              className="block text-center mt-4 text-pink-600 hover:text-pink-700 font-semibold hover:underline transition-all"
            >
              ← Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
