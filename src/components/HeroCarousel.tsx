'use client'

import React, { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'

type Slide = {
  id: number
  title: string
  desc: string
  image: string
  button: { text: string; link: string }
  overlay: string
}

const slides: Slide[] = [
  {
    id: 1,
    title: 'Create Magical Storybooks ✨',
    desc: 'Personalize your child\'s name and photo in every adventure.',
    image: '/hero1.jpg',
    button: { text: 'Start Creating', link: '/collections/story-books' },
    overlay: 'bg-gradient-to-r from-purple-600/70 to-purple-700/70',
  },
  {
    id: 2,
    title: "Unique Gifts They'll Treasure 🎁",
    desc: "Custom gifts that make every celebration special.",
    image: '/hero2.jpg',
    button: { text: 'Explore Gifts', link: '/collections' },
    overlay: 'bg-gradient-to-r from-purple-500/70 to-purple-600/70',
  },
  {
    id: 3,
    title: 'Fun That Teaches 🧠',
    desc: 'Educational toys that combine joy and learning.',
    image: '/hero1.jpg',
    button: { text: 'Shop Now', link: '/products' },
    overlay: 'bg-gradient-to-r from-purple-700/70 to-purple-800/70',
  },

]
export default function HeroCarousel() {
  const [current, setCurrent] = useState<number>(0)

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((c) => (c + 1) % slides.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [])

  return (
    <section className="relative w-full h-screen overflow-hidden bg-white">
      {/* Slides */}
      {slides.map((slide, idx) => (
        <div
          key={slide.id}
          className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
            idx === current ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
          }`}
          aria-hidden={idx !== current}
        >
          <div className="relative w-full h-full overflow-hidden">
            <Image
              src={slide.image}
              alt={slide.title}
              fill
              priority={idx === 0}
              className="object-cover"
            />
            <div className="absolute inset-0 bg-black/30"></div>
            <div className="absolute inset-0 flex items-center">
              <div className="container mx-auto px-8 lg:px-16">
                <div className="max-w-xl">
                  <h1 className="text-4xl md:text-6xl font-light text-white mb-6 leading-tight">
                    {slide.title}
                  </h1>
                  <p className="text-lg md:text-xl text-white/80 mb-8 leading-relaxed">
                    {slide.desc}
                  </p>
                  <Link
                    href={slide.button.link}
                    className="inline-block bg-white text-black px-8 py-4 rounded-none font-medium text-sm tracking-wider uppercase hover:bg-black hover:text-white transition-all duration-300 border border-white"
                  >
                    {slide.button.text}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}

      {/* Controls (dots) */}
      <div className="absolute bottom-16 left-1/2 transform -translate-x-1/2 flex space-x-3 z-20">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrent(i)}
            aria-label={`Go to slide ${i + 1}`}
            className={`w-2 h-2 rounded-full transition-all duration-300 ${
              i === current ? 'bg-white' : 'bg-white/50'
            }`}
          />
        ))}
      </div>

      {/* Navigation arrows */}
      <button
        onClick={() => setCurrent((current - 1 + slides.length) % slides.length)}
        className="absolute left-8 top-1/2 transform -translate-y-1/2 text-white/70 hover:text-white transition-colors duration-300 z-20"
        aria-label="Previous slide"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      <button
        onClick={() => setCurrent((current + 1) % slides.length)}
        className="absolute right-8 top-1/2 transform -translate-y-1/2 text-white/70 hover:text-white transition-colors duration-300 z-20"
        aria-label="Next slide"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 5l7 7-7 7" />
        </svg>
      </button>
    </section>
  )
}
