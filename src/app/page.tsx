'use client'

import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Star, ArrowRight } from 'lucide-react'
import ProductCard from '@/components/ProductCard'
import CollectionCard from '@/components/CollectionCard'
import CategoryCarousel from '@/components/CategoryCarousel'
import Header from '@/components/Header'
import HeroCarousel from '@/components/HeroCarousel'
import { COLLECTIONS, HOME_COLLECTIONS } from '@/lib/constants'

export default function HomePage() {
  // Get featured products (top rated from each collection)
  const featuredProducts = COLLECTIONS
    .flatMap(collection => collection.products)
    .sort((a, b) => b.product_item.rating - a.product_item.rating)
    .slice(0, 8)

  return (
    <div className="min-h-screen bg-white">
      <Header />

      {/* Hero Carousel */}
      <HeroCarousel />

      {/* Features Section */}
      <section className="py-20 px-8">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-16">
            <div className="text-center">
              <div className="w-12 h-12 border border-gray-300 flex items-center justify-center mx-auto mb-4">
                <span className="text-lg">🚚</span>
              </div>
              <h3 className="font-light text-gray-900 text-sm tracking-wide uppercase">Free Delivery</h3>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 border border-gray-300 flex items-center justify-center mx-auto mb-4">
                <span className="text-lg">⚡</span>
              </div>
              <h3 className="font-light text-gray-900 text-sm tracking-wide uppercase">Fast Dispatch</h3>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 border border-gray-300 flex items-center justify-center mx-auto mb-4">
                <span className="text-lg">🎨</span>
              </div>
              <h3 className="font-light text-gray-900 text-sm tracking-wide uppercase">Personalized</h3>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 border border-gray-300 flex items-center justify-center mx-auto mb-4">
                <span className="text-lg">💪</span>
              </div>
              <h3 className="font-light text-gray-900 text-sm tracking-wide uppercase">Durable</h3>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 border border-gray-300 flex items-center justify-center mx-auto mb-4">
                <span className="text-lg">📱</span>
              </div>
              <h3 className="font-light text-gray-900 text-sm tracking-wide uppercase">Easy Ordering</h3>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 border border-gray-300 flex items-center justify-center mx-auto mb-4">
                <span className="text-lg">✓</span>
              </div>
              <h3 className="font-light text-gray-900 text-sm tracking-wide uppercase">Quality Assured</h3>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Collections */}
      <section className="py-24 px-8 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-light text-gray-900 mb-4 tracking-wide">
              Featured Collections
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto leading-relaxed">
              Carefully curated collections designed for children's creativity and joy.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-16">
            {HOME_COLLECTIONS.map((collection) => (
              <CollectionCard key={collection.id} collection={collection} />
            ))}
          </div>

          <div className="text-center">
            <Link
              href="/collections"
              className="inline-flex items-center px-8 py-3 border border-gray-900 text-gray-900 font-light text-sm tracking-wider uppercase hover:bg-gray-900 hover:text-white transition-all duration-300"
            >
              View All Collections
              <ArrowRight className="ml-3 w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-24 px-8 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-light text-gray-900 mb-4 tracking-wide">
              Best Selling Products
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto leading-relaxed">
              Curated selection of our most loved personalized products.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 mb-16">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product.product_item} />
            ))}
          </div>

          <div className="text-center">
            <Link
              href="/products"
              className="inline-flex items-center px-8 py-3 border border-gray-900 text-gray-900 font-light text-sm tracking-wider uppercase hover:bg-gray-900 hover:text-white transition-all duration-300"
            >
              View All Products
              <ArrowRight className="ml-3 w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 px-8 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-light text-gray-900 mb-4 tracking-wide">
              What Parents Say
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto leading-relaxed">
              Authentic experiences from our community of happy families.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {[
              {
                name: "Priya Sharma",
                rating: 5,
                comment: "My daughter loves her personalized storybook! The quality is amazing and the customization was perfect.",
                location: "Mumbai"
              },
              {
                name: "Rahul Gupta",
                rating: 5,
                comment: "The bag tags were a huge hit at school. All her friends want one too!",
                location: "Delhi"
              },
              {
                name: "Anita Patel",
                rating: 5,
                comment: "Excellent customer service and the products arrived on time. Highly recommended!",
                location: "Bangalore"
              }
            ].map((testimonial, index) => (
              <div key={index} className="bg-white p-8">
                <div className="flex items-center mb-6">
                  <div className="flex space-x-1">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 text-gray-900 fill-current" />
                    ))}
                  </div>
                </div>
                <p className="text-gray-900 mb-6 text-base leading-relaxed italic">"{testimonial.comment}"</p>
                <div className="font-light text-gray-900 text-sm tracking-wide uppercase">{testimonial.name}</div>
                <div className="text-gray-500 text-xs tracking-wide uppercase mt-1">{testimonial.location}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-8 bg-black">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-light text-white mb-4 tracking-wide">
            Ready to Create Something Special?
          </h2>
          <p className="text-white/70 mb-12 leading-relaxed max-w-2xl mx-auto">
            Start customizing now and make your child's day extra special with personalized gifts.
          </p>
          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <Link
              href="/collections/story-books"
              className="inline-flex items-center justify-center px-8 py-3 border border-white text-white font-light text-sm tracking-wider uppercase hover:bg-white hover:text-black transition-all duration-300"
            >
              Start with Story Books
              <ArrowRight className="ml-3 w-4 h-4" />
            </Link>
            <Link
              href="/collections"
              className="inline-flex items-center justify-center px-8 py-3 border border-white text-white font-light text-sm tracking-wider uppercase hover:bg-white hover:text-black transition-all duration-300"
            >
              Browse All Collections
              <ArrowRight className="ml-3 w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
