'use client'

import { useState, useEffect, useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Sparkles, Heart } from 'lucide-react'
import { COLLECTIONS } from '@/lib/constants'

interface CategoryImageProps {
  collection: any
}

const FALLBACK_COLLECTION_IMAGE =
  'https://images.tada.kids/public/product/personalised-story-book/I240311223948584399.webp'

const resolveCollectionImage = (collection: any) => {
  if (collection.image) return collection.image
  const firstProductImage = collection.products?.[0]?.product_item?.image
  return firstProductImage || FALLBACK_COLLECTION_IMAGE
}

function CategoryImage({ collection }: CategoryImageProps) {
  const [imageError, setImageError] = useState(false)
  const primaryImage = resolveCollectionImage(collection)
  const shouldUseFallback = imageError && primaryImage !== FALLBACK_COLLECTION_IMAGE
  const imageSrc = shouldUseFallback ? FALLBACK_COLLECTION_IMAGE : primaryImage
  const isRemoteImage = imageSrc?.startsWith('http')

  const sharedAlt = `${collection.name} category - Explore magical personalized gifts`

  return isRemoteImage ? (
    <img
      src={imageSrc}
      alt={sharedAlt}
      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
      onError={() => !shouldUseFallback && setImageError(true)}
    />
  ) : (
    <Image
      src={imageSrc}
      alt={sharedAlt}
      fill
      className="object-cover group-hover:scale-110 transition-transform duration-500"
      onError={() => !shouldUseFallback && setImageError(true)}
      priority={false}
    />
  )
}

export default function CategoryCarousel() {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const [startX, setStartX] = useState(0)
  const [scrollLeft, setScrollLeft] = useState(0)
  const carouselRef = useRef<HTMLDivElement>(null)

  const itemsPerView = 4
  const totalSlides = Math.ceil(COLLECTIONS.length / itemsPerView)

  // Touch/swipe handlers for mobile
  const handleTouchStart = (e: React.TouchEvent) => {
    setIsDragging(true)
    setStartX(e.touches[0].clientX)
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return
    const x = e.touches[0].clientX
    const walk = (x - startX) * 2
    if (carouselRef.current) {
      carouselRef.current.scrollLeft = scrollLeft - walk
    }
  }

  const handleTouchEnd = () => {
    setIsDragging(false)
  }

  // Mouse drag handlers for desktop
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true)
    setStartX(e.clientX)
    if (carouselRef.current) {
      setScrollLeft(carouselRef.current.scrollLeft)
    }
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return
    e.preventDefault()
    const x = e.clientX
    const walk = (x - startX) * 2
    if (carouselRef.current) {
      carouselRef.current.scrollLeft = scrollLeft - walk
    }
  }

  const handleMouseUp = () => {
    setIsDragging(false)
  }

  const visibleCollections = COLLECTIONS.slice(currentIndex, currentIndex + itemsPerView)

  const nextSlide = () => {
    setCurrentIndex((prev) => Math.min(prev + itemsPerView, COLLECTIONS.length - itemsPerView))
  }

  const prevSlide = () => {
    setCurrentIndex((prev) => Math.max(prev - itemsPerView, 0))
  }

  return (
    <section className="relative" aria-labelledby="categories-heading">
      <div className="flex items-center justify-between mb-6 md:mb-8">
        <h2 id="categories-heading" className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent flex items-center">
          <Sparkles className="h-6 w-6 md:h-8 md:w-8 mr-2 text-primary animate-pulse" />
          ✨ Shop by Magic Category
        </h2>
      </div>

      <div className="relative overflow-hidden">
        {/* Previous button */}
        <button
          onClick={prevSlide}
          disabled={currentIndex === 0}
          className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white/90 hover:bg-white shadow-lg rounded-full p-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
          aria-label="Previous categories"
        >
          <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        <div
          ref={carouselRef}
          className="flex transition-transform duration-500 ease-in-out select-none"
          style={{ transform: `translateX(-${currentIndex * (100 / itemsPerView)}%)`, cursor: isDragging ? 'grabbing' : 'grab' }}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        >
          {COLLECTIONS.map((collection, index) => (
            <div key={collection.id} className="flex-shrink-0 w-1/2 md:w-1/4 px-2">
              <Link
                href={`/collections/${collection.slug}`}
                className="group focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-2xl block"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <article className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 border-2 border-primary/10 hover:border-primary/30 group-hover:scale-105 animate-bounce-in">
                  <div className="relative h-32 md:h-36 overflow-hidden">
                    <CategoryImage collection={collection} />
                    <div className="absolute inset-0 bg-gradient-to-t from-primary/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                      <Heart className="h-8 w-8 text-white animate-pulse" />
                    </div>
                  </div>
                  <div className="p-4 md:p-5">
                    <h3 className="font-bold text-foreground group-hover:text-primary transition-colors text-base md:text-lg mb-1">
                      {collection.name}
                    </h3>
                    {collection.sub_name && (
                      <p className="text-secondary font-semibold text-sm mb-2">{collection.sub_name}</p>
                    )}
                    <p className="text-foreground/70 text-xs md:text-sm mb-3 line-clamp-2 leading-relaxed">
                      {collection.description}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-xs md:text-sm font-semibold text-primary bg-primary/10 px-2 py-1 rounded-full">
                        🎁 {collection.products.length} items
                      </span>
                      <span className="text-primary group-hover:translate-x-1 transition-transform text-lg">
                        →
                      </span>
                    </div>
                  </div>
                </article>
              </Link>
            </div>
          ))}
        </div>

        {/* Next button */}
        <button
          onClick={nextSlide}
          disabled={currentIndex >= COLLECTIONS.length - itemsPerView}
          className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white/90 hover:bg-white shadow-lg rounded-full p-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
          aria-label="Next categories"
        >
          <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* Dots indicator */}
      <div className="flex justify-center mt-6 md:mt-8 space-x-2" role="tablist" aria-label="Category carousel navigation">
        {Array.from({ length: totalSlides }).map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentIndex(index * itemsPerView)}
            className={`btn-touch w-3 h-3 rounded-full transition-all duration-300 hover:scale-125 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 ${
              Math.floor(currentIndex / itemsPerView) === index
                ? 'bg-primary scale-125 shadow-lg'
                : 'bg-primary/30 hover:bg-primary/60'
            }`}
            aria-label={`Go to category slide ${index + 1}`}
            role="tab"
            aria-selected={Math.floor(currentIndex / itemsPerView) === index}
          />
        ))}
      </div>

      {/* Mobile swipe hint */}
      <div className="md:hidden text-center mt-4 text-foreground/60 text-sm animate-pulse">
        👆 Swipe to explore more magical categories! ✨
      </div>
    </section>
  )
}
