'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { ChevronRight, Star, Gift, Sparkles, Heart } from 'lucide-react'
import CategoryCarousel from '@/components/CategoryCarousel'
import ProductCard from '@/components/ProductCard'
import CollectionCard from '@/components/CollectionCard'
import { Product, Collection, ApiResponse } from '@/types'

// Mock data for categories (10 categories as specified)
const CATEGORIES = [
  { id: 1, name: 'Personalized Story Books', slug: 'personalized-story-books', image: '/categories/story-books.jpg', description: 'Magical adventures with your child as the hero' },
  { id: 2, name: 'School Supplies', slug: 'school-supplies', image: '/categories/school-supplies.jpg', description: 'Everything your child needs for school' },
  { id: 3, name: 'Caricatures', slug: 'caricatures', image: '/categories/caricatures.jpg', description: 'Fun cartoon versions of your family' },
  { id: 4, name: 'Name Labels', slug: 'name-labels', image: '/categories/name-labels.jpg', description: 'Personalized labels for all belongings' },
  { id: 5, name: 'Stickers', slug: 'stickers', image: '/categories/stickers.jpg', description: 'Colorful stickers for decoration' },
  { id: 6, name: 'Bag Tags', slug: 'bag-tags', image: '/categories/bag-tags.jpg', description: 'School bag identification tags' },
  { id: 7, name: 'Birthday Decor', slug: 'birthday-decor', image: '/categories/birthday-decor.jpg', description: 'Personalized birthday decorations' },
  { id: 8, name: 'Bottles', slug: 'bottles', image: '/categories/bottles.jpg', description: 'Custom water bottles and sippers' },
  { id: 9, name: 'Lunch Boxes', slug: 'lunch-boxes', image: '/categories/lunch-boxes.jpg', description: 'Personalized lunch containers' },
  { id: 10, name: 'Puzzles', slug: 'puzzles', image: '/categories/puzzles.jpg', description: 'Educational and fun puzzles' }
]

// Mock testimonials data
const TESTIMONIALS = [
  {
    id: 1,
    customerName: 'Priya Sharma',
    customerAvatar: '/testimonials/priya.jpg',
    rating: 5,
    title: 'Amazing personalized story book!',
    content: 'My daughter absolutely loves her personalized story book. The illustrations are beautiful and the story is so engaging. Highly recommend!',
    product: 'Personalized Story Book'
  },
  {
    id: 2,
    customerName: 'Rahul Verma',
    customerAvatar: '/testimonials/rahul.jpg',
    rating: 5,
    title: 'Great quality school supplies',
    content: 'The personalized pencils and notebooks are of excellent quality. My son was so excited to use them on his first day of school.',
    product: 'School Supplies'
  },
  {
    id: 3,
    customerName: 'Anjali Gupta',
    customerAvatar: '/testimonials/anjali.jpg',
    rating: 4,
    title: 'Perfect birthday surprise',
    content: 'The birthday decorations with my child\'s caricature were perfect. All the kids at the party loved it!',
    product: 'Birthday Decor'
  }
]

export default function HomePage() {
  const [trendingProducts, setTrendingProducts] = useState<Product[]>([])
  const [collections, setCollections] = useState<Collection[]>([])
  const [testimonials, setTestimonials] = useState(TESTIMONIALS)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch trending products
        const productsResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/products?trending=true&limit=8`)
        if (productsResponse.ok) {
          const productsData: ApiResponse<Product[]> = await productsResponse.json()
          setTrendingProducts(productsData.data || [])
        } else {
          console.log('Backend not available, using mock data for products')
        }

        // Fetch collections
        const collectionsResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/collections?featured=true&limit=6`)
        if (collectionsResponse.ok) {
          const collectionsData: ApiResponse<Collection[]> = await collectionsResponse.json()
          setCollections(collectionsData.data || [])
        } else {
          console.log('Backend not available, using mock data for collections')
        }

        // Fetch testimonials
        const testimonialsResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/testimonials?published=true&limit=6`)
        if (testimonialsResponse.ok) {
          const testimonialsData: ApiResponse<any[]> = await testimonialsResponse.json()
          setTestimonials(testimonialsData.data || TESTIMONIALS)
        } else {
          console.log('Backend not available, using mock testimonials')
        }
      } catch (error) {
        console.error('Error fetching data:', error)
        // Keep mock data as fallback
      } finally {
        setLoading(false)
      }
    }

    fetchData()

    // No carousel auto-play needed for static hero
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-100 via-purple-100 to-pink-100">

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 text-white py-24 relative overflow-hidden">
        {/* Animated background shapes */}
        <div className="absolute top-10 left-10 text-6xl animate-bounce">🎈</div>
        <div className="absolute bottom-10 right-10 text-6xl animate-pulse">⭐</div>
        <div className="absolute top-1/2 right-1/4 text-5xl animate-bounce" style={{ animationDelay: '0.5s' }}>🎨</div>
        
        <div className="container mx-auto px-4 text-center relative z-10">
          <h1 className="text-5xl md:text-7xl font-black mb-4 drop-shadow-lg">
            ✨ Create Magic ✨
          </h1>
          <h2 className="text-3xl md:text-5xl font-bold mb-6 text-yellow-200 drop-shadow-lg">
            Personalized Gifts for Kids 🎁
          </h2>
          <p className="text-xl md:text-2xl mb-8 text-white drop-shadow-md">
            Stories • Gifts • Memories • Joy 🚀
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link
              href="/collections/story-books"
              className="bg-yellow-400 text-purple-600 px-10 py-4 rounded-full font-bold text-lg hover:bg-yellow-300 transition-all transform hover:scale-110 shadow-xl"
            >
              📚 Story Books
            </Link>
            <Link
              href="/collections"
              className="bg-white text-purple-600 px-10 py-4 rounded-full font-bold text-lg hover:bg-gray-100 transition-all transform hover:scale-110 shadow-xl"
            >
              🛍️ Shop Now
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gradient-to-b from-yellow-100 to-orange-100">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl font-black text-center mb-12 text-purple-600">Why Kids Love Us 💖</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            <div className="bg-gradient-to-br from-blue-400 to-blue-600 text-white rounded-2xl p-6 shadow-lg transform hover:scale-110 transition-transform text-center">
              <div className="text-5xl mb-3">🚚</div>
              <h3 className="font-black text-sm">Free Delivery</h3>
            </div>
            <div className="bg-gradient-to-br from-green-400 to-green-600 text-white rounded-2xl p-6 shadow-lg transform hover:scale-110 transition-transform text-center">
              <div className="text-5xl mb-3">⚡</div>
              <h3 className="font-black text-sm">48 Hours</h3>
            </div>
            <div className="bg-gradient-to-br from-pink-400 to-pink-600 text-white rounded-2xl p-6 shadow-lg transform hover:scale-110 transition-transform text-center">
              <div className="text-5xl mb-3">🎨</div>
              <h3 className="font-black text-sm">Custom Made</h3>
            </div>
            <div className="bg-gradient-to-br from-red-400 to-red-600 text-white rounded-2xl p-6 shadow-lg transform hover:scale-110 transition-transform text-center">
              <div className="text-5xl mb-3">💪</div>
              <h3 className="font-black text-sm">High Quality</h3>
            </div>
            <div className="bg-gradient-to-br from-indigo-400 to-indigo-600 text-white rounded-2xl p-6 shadow-lg transform hover:scale-110 transition-transform text-center">
              <div className="text-5xl mb-3">📱</div>
              <h3 className="font-black text-sm">Easy to Order</h3>
            </div>
            <div className="bg-gradient-to-br from-orange-400 to-orange-600 text-white rounded-2xl p-6 shadow-lg transform hover:scale-110 transition-transform text-center">
              <div className="text-5xl mb-3">😊</div>
              <h3 className="font-black text-sm">100% Happy</h3>
            </div>
          </div>
        </div>
      </section>


      {/* What Parents Say Section */}
      <section className="py-20 bg-gradient-to-b from-pink-100 to-purple-100">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl lg:text-5xl font-black text-purple-600 mb-4">
              ⭐ Parents Love Us ⭐
            </h2>
            <p className="text-lg text-gray-700 font-semibold">
              Real stories from happy families
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
            <div className="bg-gradient-to-br from-yellow-300 to-orange-300 rounded-3xl p-8 shadow-xl transform hover:scale-105 transition-transform">
              <p className="text-gray-800 mb-4 italic font-semibold text-lg">
                "My daughter loves her personalized storybook! 📚"
              </p>
              <div className="font-black text-lg">Priya Sharma</div>
              <div className="text-gray-700 text-sm font-bold">🏙️ Mumbai</div>
            </div>

            <div className="bg-gradient-to-br from-blue-300 to-cyan-300 rounded-3xl p-8 shadow-xl transform hover:scale-105 transition-transform">
              <p className="text-gray-800 mb-4 italic font-semibold text-lg">
                "The bag tags were a huge hit at school! 🎒"
              </p>
              <div className="font-black text-lg">Rahul Gupta</div>
              <div className="text-gray-700 text-sm font-bold">🏙️ Delhi</div>
            </div>

            <div className="bg-gradient-to-br from-pink-300 to-red-300 rounded-3xl p-8 shadow-xl transform hover:scale-105 transition-transform">
              <p className="text-gray-800 mb-4 italic font-semibold text-lg">
                "Excellent service and fast delivery! 🚀"
              </p>
              <div className="font-black text-lg">Anita Patel</div>
              <div className="text-gray-700 text-sm font-bold">🏙️ Bangalore</div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Collections Section */}
      <section className="py-20 bg-gradient-to-b from-green-100 to-blue-100">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl lg:text-5xl font-black text-green-600 mb-4">
              🎁 Explore Collections 🎁
            </h2>
            <p className="text-lg text-gray-700 font-semibold">
              Carefully curated gifts to bring smiles to kids' faces
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* School Supplies Collection */}
            <div className="bg-gradient-to-br from-purple-400 to-blue-400 rounded-3xl p-8 shadow-2xl transform hover:scale-105 transition-transform text-white">
              <div className="flex items-center mb-6">
                <span className="text-6xl mr-4">🎒</span>
                <div>
                  <h3 className="text-3xl font-black">School Supplies</h3>
                  <p className="text-lg font-bold">Back to School! 📚</p>
                </div>
              </div>
              <p className="text-lg mb-6 font-semibold">
                Get your child ready for school with personalized stationery, bags, and learning materials! ✨
              </p>
              <Link href="/collections/school-supplies" className="inline-block bg-white text-purple-600 px-8 py-3 rounded-full font-black text-lg hover:bg-yellow-300 transition-all transform hover:scale-110">
                Explore Now 🚀
              </Link>
            </div>

            {/* Story Books Collection */}
            <div className="bg-gradient-to-br from-pink-400 to-orange-400 rounded-3xl p-8 shadow-2xl transform hover:scale-105 transition-transform text-white">
              <div className="flex items-center mb-6">
                <span className="text-6xl mr-4">📚</span>
                <div>
                  <h3 className="text-3xl font-black">Story Books</h3>
                  <p className="text-lg font-bold">Magical Adventures! ✨</p>
                </div>
              </div>
              <p className="text-lg mb-6 font-semibold">
                Turn your child into the hero of their own adventure with beautifully illustrated personalized storybooks! 🌟
              </p>
              <Link href="/collections/story-books" className="inline-block bg-white text-pink-600 px-8 py-3 rounded-full font-black text-lg hover:bg-yellow-300 transition-all transform hover:scale-110">
                Explore Now 🚀
              </Link>
            </div>
          </div>

          <div className="text-center mt-12">
            <Link
              href="/collections"
              className="inline-block bg-gradient-to-r from-purple-600 to-pink-600 text-white px-12 py-4 rounded-full font-black text-xl hover:shadow-xl transform hover:scale-110 transition-all shadow-lg"
            >
              View All Collections ✨
            </Link>
          </div>
        </div>
      </section>

      {/* Best Selling Products Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              Best Selling Products
            </h2>
            <p className="text-lg text-gray-600">
              Our most popular personalized gifts loved by families everywhere
            </p>
          </div>

          {loading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="bg-gray-100 rounded-2xl h-80 animate-pulse"></div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
              {trendingProducts.slice(0, 4).map((product) => (
                <div key={product.id} className="relative">
                  <ProductCard product={product} />
                  {product.id === trendingProducts[0]?.id && (
                    <div className="absolute -top-2 -right-2 bg-red-500 text-white px-2 md:px-3 py-1 rounded-full text-xs md:text-sm font-bold shadow-lg">
                      BEST SELLER
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Customer Moments Section */}
      <section className="py-16 bg-gradient-to-r from-blue-50 to-purple-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              Customer Moments
            </h2>
            <p className="text-lg text-gray-600">
              Real stories from families who have experienced the magic
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-8">
            {testimonials.map((testimonial) => (
              <div key={testimonial.id} className="bg-white rounded-xl md:rounded-2xl p-4 md:p-6 shadow-lg hover:shadow-xl transition-shadow">
                <div className="flex items-center mb-3 md:mb-4">
                  <div className="w-10 h-10 md:w-12 md:h-12 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full flex items-center justify-center text-white font-bold text-sm md:text-lg mr-3 md:mr-4">
                    {testimonial.customerName.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900 text-sm md:text-base">{testimonial.customerName}</h4>
                    <div className="flex items-center">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3 h-3 md:w-4 md:h-4 ${i < testimonial.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
                <h5 className="font-semibold text-gray-900 mb-2 text-sm md:text-base">{testimonial.title}</h5>
                <p className="text-gray-600 mb-3 md:mb-4 text-xs md:text-sm">{testimonial.content}</p>
                <div className="text-xs md:text-sm text-purple-600 font-medium">
                  Product: {testimonial.product}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Call to Action Section */}
      <section className="py-24 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 text-white relative overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute top-5 left-5 text-7xl animate-pulse">🎉</div>
        <div className="absolute bottom-5 right-5 text-7xl animate-bounce">🎁</div>
        
        <div className="container mx-auto px-4 text-center relative z-10">
          <h2 className="text-4xl lg:text-6xl font-black mb-6 drop-shadow-lg">
            🌟 Ready to Create Magic? 🌟
          </h2>
          <p className="text-2xl mb-10 font-bold drop-shadow-md max-w-2xl mx-auto">
            Start personalizing gifts that will create unforgettable memories for the special kids in your life!
          </p>
          <Link
            href="/collections"
            className="inline-flex items-center px-12 py-5 bg-yellow-400 text-purple-600 font-black text-xl rounded-full hover:bg-yellow-300 transition-all transform hover:scale-110 shadow-2xl"
          >
            🛍️ Start Shopping Now
            <ChevronRight className="ml-3 w-6 h-6" />
          </Link>
        </div>
      </section>
    </div>
  )
}