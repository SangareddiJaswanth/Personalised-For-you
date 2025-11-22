'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { Product } from '@/types'
import { addToCart } from '@/lib/cart'
import { Star, ShoppingCart } from 'lucide-react'

interface ProductCardProps {
  product: Product
}

export default function ProductCard({ product }: ProductCardProps) {
  const [imageError, setImageError] = useState(false)
  const [isAddingToCart, setIsAddingToCart] = useState(false)

  const handleImageError = () => {
    setImageError(true)
  }

  const handleAddToCart = async () => {
    setIsAddingToCart(true)
    try {
      addToCart(product)
    } catch (error) {
      console.error('Error adding to cart:', error)
    } finally {
      setIsAddingToCart(false)
    }
  }

  return (
    <article className="bg-white overflow-hidden rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 border border-gray-200">
      {/* Image Container */}
      <div className="relative aspect-square overflow-hidden bg-gray-100">
        {product.image && !imageError ? (
          product.image.startsWith('http') ? (
            <img
              src={product.image}
              alt={product.display_name}
              className="w-full h-full object-cover"
              onError={handleImageError}
            />
          ) : (
            <Image
              src={product.image}
              alt={product.display_name}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover"
              onError={handleImageError}
              priority={false}
            />
          )
        ) : (
          <div className="w-full h-full flex items-center justify-center text-4xl bg-gray-100">🎁</div>
        )}

        {/* Offer Badge */}
        {product.offer_message && (
          <div className="absolute top-2 left-2 bg-red-500 text-white px-2 py-1 text-xs font-semibold rounded">
            {product.offer_message}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-3">
        {/* Title */}
        <h3 className="text-xs font-semibold text-gray-900 line-clamp-2 mb-2 min-h-8">
          {product.display_name}
        </h3>

        {/* Rating */}
        <div className="flex items-center gap-1 mb-2">
          <div className="flex gap-0">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`w-2.5 h-2.5 ${i < Math.floor(product.rating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
              />
            ))}
          </div>
          <span className="text-xs text-gray-600">({product.total_ratings || '0'})</span>
        </div>

        {/* Price */}
        <div className="mb-3">
          <div className="flex items-baseline gap-1">
            <span className="text-sm font-bold text-gray-900">₹{product.selling_price}</span>
            {product.mrp > product.selling_price && (
              <span className="text-xs text-gray-500 line-through">₹{product.mrp}</span>
            )}
          </div>
        </div>

        {/* Delivery Time */}
        <div className="mb-3 text-xs text-green-600 font-semibold">
          ✓ Arrives in {product.processing_time.message}
        </div>

        {/* Buttons */}
        <div className="flex gap-2">
          <Link
            href={`/product/${product.slug}`}
            className="flex-1 bg-orange-500 text-white py-1.5 px-2 text-xs font-semibold rounded hover:bg-orange-600 transition-colors text-center"
          >
            Personalize
          </Link>
          <button
            onClick={handleAddToCart}
            disabled={isAddingToCart}
            className="flex-1 bg-gray-100 text-gray-900 py-1.5 px-2 text-xs font-semibold border border-gray-300 rounded hover:bg-gray-200 transition-colors disabled:opacity-50 flex items-center justify-center gap-1"
          >
            {isAddingToCart ? '...' : (
              <>
                <ShoppingCart className="w-3 h-3" />
                Add
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  )
}