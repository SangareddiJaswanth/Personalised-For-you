'use client'

import { useState, useEffect, useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ChevronLeft, ChevronRight, Package, Sparkles, Heart } from 'lucide-react'
import { COLLECTIONS } from '@/lib/constants'

interface CategoryImageProps {
  collection: any
}

function CategoryImage({ collection }: CategoryImageProps) {
  const [imageError, setImageError] = useState(false)

  if (collection.image && !imageError) {
    return collection.image.startsWith('http') ? (
      <img
        src={collection.image}
        alt={`${collection.name} category - Explore magical personalized gifts`}
        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        onError={() => setImageError(true)}
      />
    ) : (
      <Image
        src={collection.image}
        alt={`${collection.name} category - Explore magical personalized gifts`}
        fill
        className="object-cover group-hover:scale-110 transition-transform duration-500"
        onError={() => setImageError(true)}
        priority={false}
      />
    )
  }

  return (
    <div className="w-full h-full bg-gradient-to-br from-primary/20 via-secondary/20 to-accent/20 flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
      <div className="flex flex-col items-center">
        <Sparkles className="w-8 h-8 md:w-10 md:h-10 text-primary mb-2 animate-pulse" />
        <Package className="w-6 h-6 md:w-8 md:h-8 text-primary mb-1" />
        <span className="text-xs md:text-sm font-medium text-primary">
          {collection.products.length} magical items
        </span>
      </div>
    </div>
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

  const nextSlide = () => {
    setCurrentIndex((prevIndex) =>
      prevIndex + itemsPerView >= COLLECTIONS.length ? 0 : prevIndex + itemsPerView
    )
  }

  const prevSlide = () => {
    setCurrentIndex((prevIndex) =>
      prevIndex - itemsPerView < 0 ? Math.max(0, COLLECTIONS.length - itemsPerView) : prevIndex - itemsPerView
    )
  }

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

  return (
    <section className="relative" aria-labelledby="categories-heading">
      <div className="flex items-center justify-between mb-6 md:mb-8">
        <h2 id="categories-heading" className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent flex items-center">
          <Sparkles className="h-6 w-6 md:h-8 md:w-8 mr-2 text-primary animate-pulse" />
          ✨ Shop by Magic Category
        </h2>
        <div className="hidden md:flex space-x-2">
          <button
            onClick={prevSlide}
            className="btn-touch p-3 rounded-full bg-white/80 backdrop-blur-sm hover:bg-white shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={currentIndex === 0}
            aria-label="Previous categories"
          >
            <ChevronLeft className="w-5 h-5 text-primary" />
          </button>
          <button
            onClick={nextSlide}
            className="btn-touch p-3 rounded-full bg-white/80 backdrop-blur-sm hover:bg-white shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={currentIndex + itemsPerView >= COLLECTIONS.length}
            aria-label="Next categories"
          >
            <ChevronRight className="w-5 h-5 text-primary" />
          </button>
        </div>
      </div>

      <div
        ref={carouselRef}
        className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 select-none"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
      >
        {visibleCollections.map((collection, index) => (
          <Link
            key={collection.id}
            href={`/collections/${collection.slug}`}
            className="group focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-2xl"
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
        ))}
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