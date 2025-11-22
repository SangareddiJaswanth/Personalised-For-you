'use client'

import React from 'react'
import Image from 'next/image'
import Link from 'next/link'

export default function HeroCarousel() {
  return (
    <section className="relative w-full min-h-screen bg-gradient-to-br from-pink-50 via-white to-pink-50 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Text Content */}
          <div className="text-center lg:text-left">
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-light text-gray-900 mb-6 leading-tight">
              Create Magical <br />
              <span className="text-purple-600">Personalized</span> Gifts
            </h1>
            <p className="text-lg md:text-xl text-gray-600 mb-8 leading-relaxed max-w-lg">
              Transform ordinary moments into extraordinary memories with custom storybooks, artwork, and gifts designed just for your child.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Link
                href="/collections/story-books"
                className="inline-flex items-center justify-center px-8 py-4 bg-purple-600 text-white font-medium text-sm tracking-wider uppercase hover:bg-purple-700 transition-all duration-300 rounded-lg"
              >
                Start Creating
              </Link>
              <Link
                href="/collections"
                className="inline-flex items-center justify-center px-8 py-4 border border-purple-600 text-purple-600 font-medium text-sm tracking-wider uppercase hover:bg-purple-600 hover:text-white transition-all duration-300 rounded-lg"
              >
                Explore Collections
              </Link>
            </div>
          </div>

          {/* Image Content */}
          <div className="relative">
            <div className="relative w-full h-96 lg:h-[500px] rounded-2xl overflow-hidden shadow-2xl">
              <Image
                src="/hero1.jpg" // Replace with the provided image once saved
                alt="Personalized gifts for children"
                fill
                priority
                className="object-cover"
                unoptimized={true}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-purple-600/20 to-transparent"></div>
            </div>
            {/* Floating elements for visual interest */}
            <div className="absolute -top-4 -left-4 w-20 h-20 bg-yellow-400 rounded-full flex items-center justify-center text-2xl shadow-lg">
              ✨
            </div>
            <div className="absolute -bottom-4 -right-4 w-16 h-16 bg-pink-400 rounded-full flex items-center justify-center text-xl shadow-lg">
              🎁
            </div>
          </div>
        </div>
      </div>

      {/* Background decoration */}
      <div className="absolute top-20 right-10 w-32 h-32 bg-purple-200 rounded-full opacity-20"></div>
      <div className="absolute bottom-20 left-10 w-24 h-24 bg-pink-200 rounded-full opacity-20"></div>
    </section>
  )
}
