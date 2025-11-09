'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { Product } from '@/types'
import { addToCart } from '@/lib/cart'
import { Heart, ShoppingCart, Star, Sparkles } from 'lucide-react'

interface ProductCardProps {
  product: Product
}

export default function ProductCard({ product }: ProductCardProps) {
  const [imageError, setImageError] = useState(false)
  const [isAddingToCart, setIsAddingToCart] = useState(false)
  const [isHovered, setIsHovered] = useState(false)

  const handleImageError = () => {
    console.log('Product image failed to load:', product.image)
    setImageError(true)
  }

  const handleAddToCart = async () => {
    setIsAddingToCart(true)
    try {
      addToCart(product)
      // Optional: Show success message or toast
    } catch (error) {
      console.error('Error adding to cart:', error)
    } finally {
      setIsAddingToCart(false)
    }
  }

  return (
    <article
      className="bg-white overflow-hidden group"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="relative aspect-square overflow-hidden">
        {product.image && !imageError ? (
          product.image.startsWith('http') ? (
            <img
              src={product.image}
              alt={`${product.display_name} - Personalized gift for kids`}
              className="w-full h-full object-cover"
              onError={handleImageError}
            />
          ) : (
            <Image
              src={product.image}
              alt={`${product.display_name} - Personalized gift for kids`}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover"
              onError={handleImageError}
              priority={false}
            />
          )
        ) : (
          <div className="w-full h-full bg-gray-100 flex items-center justify-center">
            <div className="text-center">
              <span className="text-4xl">🎁</span>
            </div>
          </div>
        )}

        {/* Offer Badge */}
        {product.offer_message && (
          <div className="absolute top-3 left-3 bg-black text-white px-3 py-1 text-xs font-medium tracking-wide uppercase">
            {product.offer_message}
          </div>
        )}

        {/* Rating Badge */}
        <div className="absolute top-3 right-3 bg-white/90 text-gray-900 px-2 py-1 text-xs font-medium flex items-center space-x-1">
          <Star className="h-3 w-3 fill-current" />
          <span>{product.rating}</span>
        </div>
      </div>

      <div className="p-6">
        <h3 className="text-sm font-medium text-gray-900 mb-3 line-clamp-2 leading-tight">
          {product.display_name}
        </h3>

        {/* Rating Stars */}
        <div className="flex items-center mb-4" role="group" aria-label={`Rating: ${product.rating} out of 5 stars`}>
          <div className="flex items-center space-x-1">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`w-3 h-3 ${
                  i < Math.floor(product.rating) ? 'text-gray-900 fill-current' : 'text-gray-300'
                }`}
              />
            ))}
          </div>
          <span className="text-xs text-gray-500 ml-2">
            ({product.total_ratings || 'New'})
          </span>
        </div>

        {/* Price Section */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-baseline space-x-2">
            <span className="text-lg font-medium text-gray-900">
              ₹{product.selling_price}
            </span>
            {product.mrp > product.selling_price && (
              <span className="text-sm text-gray-500 line-through">
                ₹{product.mrp}
              </span>
            )}
          </div>
          <span className="text-xs text-gray-500 uppercase tracking-wide">
            {product.processing_time.message}
          </span>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2">
          <Link
            href={`/product/${product.slug}`}
            className="w-full bg-black text-white py-3 px-4 text-sm font-medium tracking-wide uppercase hover:bg-gray-900 transition-colors duration-300 flex items-center justify-center"
            aria-label={`Personalize ${product.display_name}`}
          >
            Personalize
          </Link>
          <button
            onClick={handleAddToCart}
            disabled={isAddingToCart}
            className="w-full border border-gray-300 text-gray-900 py-3 px-4 text-sm font-medium tracking-wide uppercase hover:bg-gray-900 hover:text-white transition-all duration-300 flex items-center justify-center"
            title="Add to Cart"
            aria-label={`Add ${product.display_name} to cart`}
          >
            {isAddingToCart ? (
              <div className="animate-spin h-4 w-4 border-2 border-gray-900 border-t-transparent rounded-full" />
            ) : (
              'Add to Cart'
            )}
          </button>
        </div>
      </div>
    </article>
  )
}