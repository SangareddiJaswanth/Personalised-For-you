'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Minus, Plus, Trash2, Tag, X } from 'lucide-react'
import { useState, useEffect } from 'react'
import { getCart, updateQuantity, removeFromCart, getCartTotalWithDiscount, applyCoupon, removeCoupon, getAppliedCoupon } from '@/lib/cart'
import { CartItem } from '@/types'

export default function CartPage() {
  const [cart, setCart] = useState<CartItem[]>([])
  const [couponCode, setCouponCode] = useState('')
  const [couponMessage, setCouponMessage] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number; discountType?: string; discountValue?: number; description?: string } | null>(null)

  useEffect(() => {
    setCart(getCart())
    setAppliedCoupon(getAppliedCoupon())
  }, [])

  const handleQuantityChange = (productId: number, newQuantity: number, customization?: any) => {
    updateQuantity(productId, newQuantity, customization)
    setCart(getCart())
  }

  const handleRemoveItem = (productId: number, customization?: any) => {
    removeFromCart(productId, customization)
    setCart(getCart())
  }

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return

    try {
      const result = await applyCoupon(couponCode.trim())
      if (result.success) {
        setAppliedCoupon(getAppliedCoupon())
        setCouponMessage(`Coupon applied! ₹${result.discount} off`)
        setCouponCode('')
      } else {
        setCouponMessage(result.message || 'Invalid coupon code')
      }
    } catch (error) {
      setCouponMessage('Failed to apply coupon. Please try again.')
    }
  }

  const handleRemoveCoupon = () => {
    removeCoupon()
    setAppliedCoupon(null)
    setCouponMessage('')
  }

  const { subtotal, discount, shipping, total } = getCartTotalWithDiscount()

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="mb-8">
            <div className="text-6xl mb-4">🛒</div>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">Your Cart is Empty</h1>
            <p className="text-gray-600 text-lg mb-8">
              Add some magical personalized gifts for kids to get started! ✨
            </p>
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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2 text-center">🛒 Your Magical Cart</h1>
        <p className="text-gray-600 text-center mb-8">Review your personalized gifts before checkout</p>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cart.map((item, index) => (
              <div key={`${item.product.id}-${index}`} className="bg-white rounded-xl shadow-lg p-6 border border-pink-100 hover:shadow-xl transition-shadow duration-200">
                <div className="flex items-center space-x-4">
                  <div className="relative h-24 w-24 flex-shrink-0">
                    <Image
                      src={item.product.image}
                      alt={item.product.display_name}
                      fill
                      className="object-cover rounded-md"
                    />
                  </div>

                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {item.product.display_name}
                    </h3>
                    <p className="text-gray-600">{item.product.tail_name}</p>

                    {item.customization?.childName && (
                      <div className="mt-2 space-y-1">
                        <p className="text-sm text-pink-600 font-medium">
                          🎨 Customized for: {item.customization.childName}
                        </p>
                        {item.customization.childPhoto && (
                          <div className="flex items-center space-x-2">
                            <div className="w-8 h-8 rounded-full overflow-hidden border-2 border-pink-200">
                              <Image
                                src={item.customization.childPhoto}
                                alt={`${item.customization.childName}'s photo`}
                                width={32}
                                height={32}
                                className="object-cover"
                              />
                            </div>
                            <span className="text-xs text-gray-500">Personal photo added</span>
                          </div>
                        )}
                        {item.customization.selectedStyle && (
                          <p className="text-xs text-gray-500">
                            Style: {item.customization.selectedStyle}
                          </p>
                        )}
                      </div>
                    )}

                    <div className="flex items-center justify-between mt-4">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleQuantityChange(
                            item.product.id,
                            item.quantity - 1,
                            item.customization
                          )}
                          className="p-1 border-2 border-gray-300 rounded-md hover:bg-gray-50 bg-white"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="px-3 py-1 border-2 border-gray-300 rounded-md bg-white">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => handleQuantityChange(
                            item.product.id,
                            item.quantity + 1,
                            item.customization
                          )}
                          className="p-1 border-2 border-gray-300 rounded-md hover:bg-gray-50 bg-white"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex items-center space-x-4">
                        <span className="text-lg font-semibold text-gray-900">
                          ₹{item.product.selling_price * item.quantity}
                        </span>
                        <button
                          onClick={() => handleRemoveItem(item.product.id, item.customization)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-md"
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

          {/* Order Summary */}
           <div className="bg-white rounded-xl shadow-lg p-6 h-fit border border-pink-100">
             <h2 className="text-xl font-semibold text-gray-900 mb-4">🛒 Order Summary</h2>

             {/* Coupon Section */}
             <div className="mb-4">
               <label className="block text-sm font-medium text-gray-700 mb-2">
                 Have a coupon code? 🎟️
               </label>
               {appliedCoupon ? (
                 <div className="flex items-center justify-between bg-green-50 border border-green-200 rounded-md p-3 mb-2">
                   <div className="flex items-center space-x-2">
                     <Tag className="w-4 h-4 text-green-600" />
                     <div>
                       <span className="text-sm font-medium text-green-800">
                         {appliedCoupon.code}
                       </span>
                       {appliedCoupon.description && (
                         <p className="text-xs text-green-600">{appliedCoupon.description}</p>
                       )}
                       <p className="text-xs text-green-700">
                         {appliedCoupon.discountType === 'percentage'
                           ? `${appliedCoupon.discountValue}% off`
                           : `₹${appliedCoupon.discount} off`
                         }
                       </p>
                     </div>
                   </div>
                   <button
                     onClick={handleRemoveCoupon}
                     className="text-green-600 hover:text-green-800"
                   >
                     <X className="w-4 h-4" />
                   </button>
                 </div>
               ) : (
                 <div className="flex space-x-2">
                   <input
                     type="text"
                     value={couponCode}
                     onChange={(e) => setCouponCode(e.target.value)}
                     placeholder="Enter coupon code"
                     className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent bg-white text-black placeholder:text-gray-500"
                   />
                   <button
                     onClick={handleApplyCoupon}
                     className="px-4 py-2 bg-pink-600 text-white rounded-md hover:bg-pink-700 transition-colors duration-200"
                   >
                     Apply
                   </button>
                 </div>
               )}
               {couponMessage && (
                 <p className={`text-sm mt-1 ${appliedCoupon ? 'text-green-600' : 'text-red-600'}`}>
                   {couponMessage}
                 </p>
               )}
             </div>

             <div className="space-y-3 mb-6">
               <div className="flex justify-between text-gray-700">
                 <span className="font-medium">Price ({cart.reduce((sum, item) => sum + item.quantity, 0)} items)</span>
                 <span className="font-semibold">₹{subtotal}</span>
               </div>
               {discount > 0 && (
                 <div className="flex justify-between text-green-600">
                   <span className="font-medium">Discount ({appliedCoupon?.code})</span>
                   <span className="font-semibold">-₹{discount}</span>
                 </div>
               )}
               <div className="flex justify-between text-gray-700">
                 <span className="font-medium">Delivery Charges</span>
                 <span className="font-semibold">
                   {shipping === 0 ? (
                     <span className="text-green-600">FREE</span>
                   ) : (
                     <span>₹{shipping}</span>
                   )}
                 </span>
               </div>
               {subtotal < 999 && (
                 <div className="text-xs text-gray-500 bg-blue-50 p-2 rounded">
                   Add items worth ₹{999 - subtotal} more for FREE delivery
                 </div>
               )}
             </div>

             <div className="border-t border-gray-200 pt-4">
               <div className="flex justify-between text-xl font-bold text-gray-900">
                 <span>Total Amount</span>
                 <span className="text-pink-600">₹{total}</span>
               </div>
               {subtotal >= 999 && (
                 <div className="text-sm text-green-600 mt-1">
                   You saved ₹50 on delivery!
                 </div>
               )}
             </div>

             <Link
               href="/checkout"
               className="block w-full bg-pink-600 text-white py-3 px-6 rounded-md hover:bg-pink-700 transition-colors duration-200 mt-6 text-center font-medium border-2 border-pink-600"
             >
               Proceed to Checkout 🛍️
             </Link>

             <Link
               href="/collections"
               className="block text-center mt-4 text-pink-600 hover:text-pink-700 font-medium"
             >
               Continue Shopping
             </Link>
           </div>
        </div>
      </div>
    </div>
  )
}