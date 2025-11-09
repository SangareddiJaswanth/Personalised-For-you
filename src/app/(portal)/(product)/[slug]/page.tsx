'use client'

import { notFound } from 'next/navigation'
import Image from 'next/image'
import { ShoppingCart, Heart, Star, Truck, Shield, RotateCcw, Sparkles } from 'lucide-react'
import { useState, useEffect } from 'react'
import { COLLECTIONS } from '@/lib/constants'
import CustomizationForm from '@/components/CustomizationForm'
import ProductPreview from '@/components/ProductPreview'
import ProductCard from '@/components/ProductCard'
import { addToCart } from '@/lib/cart'
import { Product, CustomizationData } from '@/types'

interface ProductPageProps {
  params: {
    slug: string
  }
}

export default function ProductPage({ params }: ProductPageProps) {
  const [customization, setCustomization] = useState<CustomizationData>({
    childName: '',
    childPhoto: null,
    selectedStyle: '',
    additionalNotes: '',
    theme: '',
    colors: {
      primary: '#ec4899',
      secondary: '#8b5cf6'
    }
  })
  const [isAddingToCart, setIsAddingToCart] = useState(false)
  const [product, setProduct] = useState<Product | null>(null)
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Find product across all collections
  useEffect(() => {
    const findProduct = async () => {
      const resolvedParams = await params
      for (const collection of COLLECTIONS) {
        const found = collection.products.find(p => p.product_item.slug === resolvedParams.slug)
        if (found) {
          setProduct(found.product_item)
          // Get related products from same collection
          const related = collection.products
            .filter(p => p.product_item.id !== found.product_item.id)
            .slice(0, 4)
            .map(p => p.product_item)
          setRelatedProducts(related)
          break
        }
      }
      setIsLoading(false)
    }

    findProduct()
  }, [params])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your magical product...</p>
        </div>
      </div>
    )
  }

  if (!product) {
    notFound()
  }

  const handleAddToCart = async () => {
    setIsAddingToCart(true)
    try {
      addToCart(product, customization)
      // Optional: Show success message or toast
    } catch (error) {
      console.error('Error adding to cart:', error)
    } finally {
      setIsAddingToCart(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header with Sparkles */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <Sparkles className="w-6 h-6 text-pink-500" />
            <h1 className="text-2xl font-bold text-gray-800">Create Magic for Your Little One</h1>
            <Sparkles className="w-6 h-6 text-purple-500" />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Product Preview */}
          <div className="lg:col-span-1">
            <ProductPreview product={product} customization={customization} />
          </div>

          {/* Middle Column - Product Details and Customization */}
          <div className="lg:col-span-1 space-y-6">
            {/* Product Image */}
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
              <div className="relative h-64 lg:h-80">
                <Image
                  src={product.image}
                  alt={product.display_name}
                  fill
                  className="object-cover"
                />
                {product.offer_message && (
                  <div className="absolute top-4 left-4 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-semibold">
                    {product.offer_message}
                  </div>
                )}
              </div>
            </div>

            {/* Product Info */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="space-y-4">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 mb-1">
                    {product.display_name}
                  </h1>
                  <p className="text-gray-600 text-sm">{product.tail_name}</p>
                </div>

                {/* Rating */}
                <div className="flex items-center space-x-2">
                  <div className="flex items-center">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < product.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-gray-600 text-sm">
                    ({product.total_ratings} reviews)
                  </span>
                </div>

                {/* Price */}
                <div className="flex items-center space-x-3">
                  <span className="text-3xl font-bold text-gray-900">
                    ₹{product.selling_price}
                  </span>
                  {product.mrp > product.selling_price && (
                    <span className="text-xl text-gray-500 line-through">
                      ₹{product.mrp}
                    </span>
                  )}
                </div>

                {/* Processing Time & COD */}
                <div className="space-y-2 text-sm text-gray-600">
                  <div><strong>Processing Time:</strong> {product.processing_time.message}</div>
                  <div><strong>Cash on Delivery:</strong> {product.enable_cod ? 'Available' : 'Not Available'}</div>
                </div>

                {/* Features */}
                <div className="grid grid-cols-3 gap-3 py-4">
                  <div className="flex flex-col items-center text-center space-y-1">
                    <Truck className="w-5 h-5 text-green-600" />
                    <span className="text-xs text-gray-600">Free Shipping</span>
                  </div>
                  <div className="flex flex-col items-center text-center space-y-1">
                    <Shield className="w-5 h-5 text-blue-600" />
                    <span className="text-xs text-gray-600">Secure Payment</span>
                  </div>
                  <div className="flex flex-col items-center text-center space-y-1">
                    <RotateCcw className="w-5 h-5 text-purple-600" />
                    <span className="text-xs text-gray-600">Easy Returns</span>
                  </div>
                </div>

                {/* Add to Cart */}
                <button
                  onClick={handleAddToCart}
                  disabled={isAddingToCart}
                  className="w-full bg-gradient-to-r from-purple-600 to-purple-700 text-white py-3 px-6 rounded-lg hover:from-purple-700 hover:to-purple-800 disabled:from-purple-300 disabled:to-purple-400 transition-all duration-200 flex items-center justify-center space-x-2 font-semibold shadow-lg"
                >
                  {isAddingToCart ? (
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  ) : (
                    <ShoppingCart className="w-5 h-5" />
                  )}
                  <span>{isAddingToCart ? 'Adding Magic...' : 'Add to Cart'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Column - Customization Form */}
          <div className="lg:col-span-1">
            <CustomizationForm
              product={product}
              onCustomizationChange={setCustomization}
            />
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="mt-12">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">More Magical Products</h2>
              <p className="text-gray-600">Discover other personalized treasures for your little one</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((relatedProduct) => (
                <ProductCard key={relatedProduct.id} product={relatedProduct} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
