'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { getCart, getCartTotal, clearCart, getCartTotalWithDiscount, getAppliedCoupon, applyCoupon, removeCoupon } from '@/lib/cart'
import { CartItem } from '@/types'
import {
  createOrder,
  loadRazorpayScript,
  initializeRazorpayPayment,
  formatAmount,
  verifyPayment
} from '@/lib/payment'

export default function CheckoutPage() {
  const router = useRouter()
  const [cart, setCart] = useState<CartItem[]>([])
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    paymentMethod: 'razorpay'
  })
  const [isLoadingPincode, setIsLoadingPincode] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState('')
  const [razorpayLoaded, setRazorpayLoaded] = useState(false)
  const [couponCode, setCouponCode] = useState('')
  const [couponError, setCouponError] = useState('')
  const [couponSuccess, setCouponSuccess] = useState('')
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false)

  useEffect(() => {
    const cartItems = getCart()
    if (cartItems.length === 0) {
      router.push('/cart')
      return
    }
    setCart(cartItems)

    // Load Razorpay script
    loadRazorpayScript().then(setRazorpayLoaded)
  }, [router])

  const handleInputChange = async (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))

    // Auto-fill city and state based on pincode
    if (name === 'pincode' && value.length === 6) {
      await fetchLocationFromPincode(value)
    }
  }

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) {
      setCouponError('Please enter a coupon code')
      return
    }

    setIsApplyingCoupon(true)
    setCouponError('')
    setCouponSuccess('')

    try {
      const cartTotal = getCartTotal()
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/coupons/validate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code: couponCode.trim(),
          cartTotal,
        }),
      })

      const data = await response.json()

      if (data.success) {
        // Apply coupon using the cart library function
        const result = await applyCoupon(couponCode.trim())
        if (result.success) {
          setCouponSuccess(`Coupon applied! You saved ₹${result.discount}`)
          setCouponCode('')
          // Force re-render to update totals
          setCart([...getCart()])
        } else {
          setCouponError(result.message || 'Invalid coupon code')
        }
      } else {
        setCouponError(data.message || 'Invalid coupon code')
      }
    } catch (error) {
      console.error('Coupon validation error:', error)
      setCouponError('Failed to validate coupon. Please try again.')
    } finally {
      setIsApplyingCoupon(false)
    }
  }

  const handleRemoveCoupon = () => {
    removeCoupon()
    setCouponSuccess('')
    setCouponError('')
    setCouponCode('')
    // Force re-render to update totals
    setCart([...getCart()])
  }

  const fetchLocationFromPincode = async (pincode: string) => {
    setIsLoadingPincode(true)
    try {
      // Using India Post API or similar service
      const response = await fetch(`https://api.postalpincode.in/pincode/${pincode}`)
      const data = await response.json()

      if (data[0].Status === 'Success') {
        const postOffice = data[0].PostOffice[0]
        setFormData(prev => ({
          ...prev,
          city: postOffice.District || postOffice.Name,
          state: postOffice.State
        }))
      }
    } catch (error) {
      console.error('Error fetching location data:', error)
    } finally {
      setIsLoadingPincode(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsProcessing(true)
    setError('')

    try {
      const { subtotal, discount, total } = getCartTotalWithDiscount()

      const paymentData = {
        orderId: `order_${Date.now()}`,
        amount: total,
        currency: 'INR',
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        address: {
          name: formData.name,
          street: formData.address,
          city: formData.city,
          state: formData.state,
          zipCode: formData.pincode,
          country: 'India',
          phone: formData.phone
        },
        items: cart,
        paymentMethod: formData.paymentMethod as 'razorpay' | 'paytm'
      }

      if (formData.paymentMethod === 'razorpay') {
        if (!razorpayLoaded) {
          setError('Razorpay is not loaded. Please refresh the page.')
          return
        }

        // Create order on backend
        const orderResponse = await createOrder(paymentData)

        if (!orderResponse.success) {
          setError(orderResponse.message || 'Failed to create order')
          return
        }

        // Initialize Razorpay payment
        initializeRazorpayPayment(
          {
            id: orderResponse.razorpayOrderId!,
            amount: total,
            currency: 'INR'
          },
          {
            name: formData.name,
            email: formData.email,
            phone: formData.phone
          },
          async (response) => {
            // Payment successful
            const verifyResponse = await verifyPayment(
              response.razorpay_payment_id,
              response.razorpay_order_id,
              response.razorpay_signature
            )

            if (verifyResponse.success) {
              clearCart()
              router.push(`/order-confirmation/${orderResponse.orderId}`)
            } else {
              setError('Payment verification failed')
            }
          },
          (error) => {
            console.error('Payment failed:', error)
            setError('Payment was cancelled or failed')
          }
        )
      } else {
        // Handle Paytm or other payment methods
        setError('Paytm integration not implemented yet')
      }
    } catch (error) {
      console.error('Order submission error:', error)
      setError('Failed to process order. Please try again.')
    } finally {
      setIsProcessing(false)
    }
  }

  const { subtotal, discount, shipping, total } = getCartTotalWithDiscount()

  if (cart.length === 0) {
    return <div>Loading...</div>
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Checkout</h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Order Form */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Shipping Information</h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500 bg-white text-black placeholder:text-gray-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email *
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500 bg-white text-black placeholder:text-gray-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500 bg-white text-black placeholder:text-gray-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Address *
                </label>
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  required
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500 bg-white text-black placeholder:text-gray-500"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    City *
                  </label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500 bg-white text-black placeholder:text-gray-500"
                    placeholder="Enter your city"
                    disabled={isLoadingPincode}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    State *
                  </label>
                  <select
                    name="state"
                    value={formData.state}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500 bg-white text-black"
                    disabled={isLoadingPincode}
                  >
                    <option value="">Select State</option>
                    <option value="Andhra Pradesh">Andhra Pradesh</option>
                    <option value="Arunachal Pradesh">Arunachal Pradesh</option>
                    <option value="Assam">Assam</option>
                    <option value="Bihar">Bihar</option>
                    <option value="Chhattisgarh">Chhattisgarh</option>
                    <option value="Goa">Goa</option>
                    <option value="Gujarat">Gujarat</option>
                    <option value="Haryana">Haryana</option>
                    <option value="Himachal Pradesh">Himachal Pradesh</option>
                    <option value="Jharkhand">Jharkhand</option>
                    <option value="Karnataka">Karnataka</option>
                    <option value="Kerala">Kerala</option>
                    <option value="Madhya Pradesh">Madhya Pradesh</option>
                    <option value="Maharashtra">Maharashtra</option>
                    <option value="Manipur">Manipur</option>
                    <option value="Meghalaya">Meghalaya</option>
                    <option value="Mizoram">Mizoram</option>
                    <option value="Nagaland">Nagaland</option>
                    <option value="Odisha">Odisha</option>
                    <option value="Punjab">Punjab</option>
                    <option value="Rajasthan">Rajasthan</option>
                    <option value="Sikkim">Sikkim</option>
                    <option value="Tamil Nadu">Tamil Nadu</option>
                    <option value="Telangana">Telangana</option>
                    <option value="Tripura">Tripura</option>
                    <option value="Uttar Pradesh">Uttar Pradesh</option>
                    <option value="Uttarakhand">Uttarakhand</option>
                    <option value="West Bengal">West Bengal</option>
                    <option value="Delhi">Delhi</option>
                    <option value="Jammu and Kashmir">Jammu and Kashmir</option>
                    <option value="Ladakh">Ladakh</option>
                    <option value="Puducherry">Puducherry</option>
                    <option value="Chandigarh">Chandigarh</option>
                    <option value="Andaman and Nicobar Islands">Andaman and Nicobar Islands</option>
                    <option value="Dadra and Nagar Haveli and Daman and Diu">Dadra and Nagar Haveli and Daman and Diu</option>
                    <option value="Lakshadweep">Lakshadweep</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Pincode *
                  </label>
                  <input
                    type="text"
                    name="pincode"
                    value={formData.pincode}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500 bg-white text-black placeholder:text-gray-500"
                    placeholder="Enter 6-digit pincode"
                    maxLength={6}
                    pattern="[0-9]{6}"
                  />
                  {isLoadingPincode && (
                    <div className="mt-1 text-sm text-blue-600 flex items-center">
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Fetching location details...
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Payment Method
                </label>
                <div className="space-y-2">
                  <div className="flex items-center">
                    <input
                      type="radio"
                      id="razorpay"
                      name="paymentMethod"
                      value="razorpay"
                      checked={formData.paymentMethod === 'razorpay'}
                      onChange={handleInputChange}
                      className="h-4 w-4 text-pink-600 focus:ring-pink-500 border-gray-300"
                    />
                    <label htmlFor="razorpay" className="ml-2 block text-sm text-gray-900">
                      💳 Razorpay (Secure Online Payment)
                    </label>
                  </div>
                  <div className="flex items-center">
                    <input
                      type="radio"
                      id="paytm"
                      name="paymentMethod"
                      value="paytm"
                      checked={formData.paymentMethod === 'paytm'}
                      onChange={handleInputChange}
                      className="h-4 w-4 text-pink-600 focus:ring-pink-500 border-gray-300"
                    />
                    <label htmlFor="paytm" className="ml-2 block text-sm text-gray-900">
                      📱 Paytm (Coming Soon)
                    </label>
                  </div>
                  <div className="flex items-center">
                    <input
                      type="radio"
                      id="cod"
                      name="paymentMethod"
                      value="cod"
                      checked={formData.paymentMethod === 'cod'}
                      onChange={handleInputChange}
                      className="h-4 w-4 text-pink-600 focus:ring-pink-500 border-gray-300"
                    />
                    <label htmlFor="cod" className="ml-2 block text-sm text-gray-900">
                      🚚 Cash on Delivery
                    </label>
                  </div>
                </div>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md mb-4">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isProcessing}
                className="w-full bg-pink-600 text-white py-3 px-6 rounded-md hover:bg-pink-700 disabled:bg-pink-400 disabled:cursor-not-allowed transition-colors duration-200 font-semibold text-lg"
              >
                {isProcessing ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Processing...
                  </span>
                ) : (
                  `Pay ${formatAmount(total)}`
                )}
              </button>
            </form>
          </div>

          {/* Order Summary */}
          <div className="bg-white rounded-lg shadow-md p-6 h-fit">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Order Summary</h2>

            <div className="space-y-4 mb-6">
              {cart.map((item, index) => (
                <div key={`${item.product.id}-${index}`} className="flex justify-between items-center border-b border-gray-100 pb-4">
                  <div className="flex-1">
                    <p className="font-medium text-gray-900 text-sm md:text-base">{item.product.display_name}</p>
                    <p className="text-sm text-gray-600">Quantity: {item.quantity}</p>
                    {item.customization?.childName && (
                      <p className="text-sm text-gray-500">For: {item.customization.childName}</p>
                    )}
                  </div>
                  <span className="font-semibold text-gray-900 text-sm md:text-base ml-4">
                    ₹{item.product.selling_price * item.quantity}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-sm text-gray-700">
                <span className="font-medium">Price ({cart.length} items)</span>
                <span className="font-semibold">₹{subtotal}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-sm text-green-600">
                  <span className="font-medium">Discount ({getAppliedCoupon()?.code})</span>
                  <span className="font-semibold">-₹{discount}</span>
                </div>
              )}
              <div className="flex justify-between text-sm text-gray-700">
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
              <div className="flex justify-between text-lg font-bold text-gray-900">
                <span>Total Amount</span>
                <span className="text-pink-600">₹{total}</span>
              </div>
              {discount > 0 && (
                <div className="text-sm text-green-600 mt-1 font-medium">
                  🎉 You saved ₹{discount} with {getAppliedCoupon()?.code}!
                </div>
              )}
              {subtotal >= 999 && (
                <div className="text-sm text-green-600 mt-1">
                  You saved ₹50 on delivery!
                </div>
              )}
            </div>

            {/* Coupon Code Section */}
            <div className="mt-6 p-4 bg-gray-50 rounded-lg">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Have a coupon code? 🎟️
              </label>
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="Enter coupon code"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500 bg-white text-black text-sm placeholder:text-gray-500"
                  disabled={isApplyingCoupon}
                />
                <button
                  onClick={handleApplyCoupon}
                  disabled={isApplyingCoupon || !couponCode.trim()}
                  className="px-4 py-2 bg-pink-600 text-white text-sm font-medium rounded-md hover:bg-pink-700 disabled:bg-pink-400 disabled:cursor-not-allowed transition-colors"
                >
                  {isApplyingCoupon ? 'Applying...' : 'Apply'}
                </button>
              </div>
              {couponError && (
                <p className="text-red-600 text-sm mt-2">{couponError}</p>
              )}
              {couponSuccess && (
                <div className="mt-2 p-3 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-green-800 text-sm font-medium">{couponSuccess}</p>
                      <p className="text-green-600 text-xs mt-1">
                        You saved ₹{getAppliedCoupon()?.discount || 0} on this order!
                      </p>
                    </div>
                    <button
                      onClick={handleRemoveCoupon}
                      className="text-green-600 hover:text-green-800 text-xs underline ml-2"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 space-y-3">
              <button className="w-full bg-pink-600 text-white py-3 px-6 rounded-md hover:bg-pink-700 transition-colors duration-200 font-semibold text-lg">
                Proceed to Checkout 🛍️
              </button>
              <button className="w-full border-2 border-pink-600 text-pink-600 py-3 px-6 rounded-md hover:bg-pink-50 transition-colors duration-200 font-semibold text-lg">
                Continue Shopping
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}