import { CartItem } from '@/types'

declare global {
  interface Window {
    Razorpay: any
  }
}

export interface PaymentData {
  orderId: string
  amount: number
  currency: string
  name: string
  email: string
  phone: string
  address: {
    name: string
    street: string
    city: string
    state: string
    zipCode: string
    country: string
    phone: string
  }
  items: CartItem[]
  paymentMethod: 'razorpay' | 'paytm'
}

export interface OrderResponse {
  success: boolean
  orderId?: string
  razorpayOrderId?: string
  message?: string
}

// Create order on backend
export async function createOrder(paymentData: PaymentData): Promise<OrderResponse> {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/orders/create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(paymentData),
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Failed to create order')
    }

    return data
  } catch (error) {
    console.error('Error creating order:', error)
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Failed to create order'
    }
  }
}

// Verify payment
export async function verifyPayment(paymentId: string, orderId: string, signature: string): Promise<OrderResponse> {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/orders/verify-payment`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        paymentId,
        orderId,
        signature,
      }),
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Payment verification failed')
    }

    return data
  } catch (error) {
    console.error('Error verifying payment:', error)
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Payment verification failed'
    }
  }
}

// Initialize Razorpay payment
export function initializeRazorpayPayment(
  orderData: {
    id: string
    amount: number
    currency: string
  },
  customerData: {
    name: string
    email: string
    phone: string
  },
  onSuccess: (response: any) => void,
  onFailure: (error: any) => void
) {
  const options = {
    key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || 'rzp_test_your_key_here', // Replace with your Razorpay key
    amount: orderData.amount,
    currency: orderData.currency,
    name: 'Sproutly',
    description: 'Personalized Kids Products',
    order_id: orderData.id,
    prefill: {
      name: customerData.name,
      email: customerData.email,
      contact: customerData.phone,
    },
    theme: {
      color: '#FF69B4', // Pink theme for kids
    },
    handler: onSuccess,
    modal: {
      ondismiss: onFailure,
    },
  }

  const rzp = new window.Razorpay(options)
  rzp.open()
}

// Load Razorpay script
export function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true)
      return
    }

    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })
}

// Format amount for Razorpay (in paisa)
export function formatAmountForRazorpay(amount: number): number {
  return Math.round(amount * 100) // Convert to paisa
}

// Format amount for display
export function formatAmount(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`
}