'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { Collection } from '@/types'
import { ShoppingBag, Sparkles, ArrowRight, Heart } from 'lucide-react'

interface CollectionCardProps {
  collection: Collection
}

export default function CollectionCard({ collection }: CollectionCardProps) {
  const [imageError, setImageError] = useState(false)
  const [isHovered, setIsHovered] = useState(false)

  const handleImageError = () => {
    console.log('Image failed to load:', collection.image)
    setImageError(true)
  }

  return (
    <article
      className="bg-white overflow-hidden group"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        {collection.image && !imageError ? (
          collection.image.startsWith('http') ? (
            <img
              src={collection.image}
              alt={`${collection.name} collection - Magical personalized gifts for kids`}
              className="w-full h-full object-cover"
              onError={handleImageError}
            />
          ) : (
            <Image
              src={collection.image}
              alt={`${collection.name} collection - Magical personalized gifts for kids`}
              fill
              className="object-cover"
              priority={false}
            />
          )
        ) : (
          <div className="w-full h-full bg-gray-100 flex items-center justify-center">
            <div className="text-center">
              <span className="text-4xl">📚</span>
            </div>
          </div>
        )}

        {/* Product Count Badge */}
        <div className="absolute top-3 right-3 bg-white/90 text-gray-900 px-2 py-1 text-xs font-medium">
          {collection.products.length} items
        </div>
      </div>

      <div className="p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-2 leading-tight">
          {collection.name}
        </h3>
        {collection.sub_name && (
          <p className="text-gray-600 font-medium mb-3 text-sm">{collection.sub_name}</p>
        )}
        <p className="text-gray-600 mb-6 line-clamp-3 leading-relaxed text-sm">
          {collection.description}
        </p>

        <Link
          href={`/collections/${collection.slug}`}
          className="inline-flex items-center w-full justify-center border border-gray-300 text-gray-900 py-3 px-4 text-sm font-medium tracking-wide uppercase hover:bg-gray-900 hover:text-white transition-all duration-300"
          aria-label={`Explore ${collection.name} collection`}
        >
          Explore Collection
          <ArrowRight className="w-4 h-4 ml-2" />
        </Link>
      </div>
    </article>
  )
}