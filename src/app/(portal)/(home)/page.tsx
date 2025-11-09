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
    <div className="min-h-screen bg-white">

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-purple-600 via-pink-500 to-orange-400 text-white py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-4">
            Create Magical Storybooks ✨
          </h1>
          <p className="text-xl md:text-2xl mb-6">
            Unique Gifts They'll Treasure 🎁
          </p>
          <p className="text-lg md:text-xl mb-8">
            Fun That Teaches 🧠
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link
              href="/collections/story-books"
              className="bg-white text-purple-600 px-8 py-4 rounded-lg font-bold text-lg hover:bg-gray-100 transition-colors"
            >
              Start with Story Books
            </Link>
            <Link
              href="/collections"
              className="border-2 border-white text-white px-8 py-4 rounded-lg font-bold text-lg hover:bg-white hover:text-purple-600 transition-colors"
            >
              Browse All Collections
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8">
            <div className="text-center">
              <div className="text-4xl mb-2">🚚</div>
              <h3 className="font-bold text-sm">All India Free Delivery</h3>
            </div>
            <div className="text-center">
              <div className="text-4xl mb-2">⚡</div>
              <h3 className="font-bold text-sm">Dispatch Within 48 Hours</h3>
            </div>
            <div className="text-center">
              <div className="text-4xl mb-2">🎨</div>
              <h3 className="font-bold text-sm">Personalised For you</h3>
            </div>
            <div className="text-center">
              <div className="text-4xl mb-2">💪</div>
              <h3 className="font-bold text-sm">Made To Last</h3>
            </div>
            <div className="text-center">
              <div className="text-4xl mb-2">📱</div>
              <h3 className="font-bold text-sm">Easy Ordering</h3>
            </div>
            <div className="text-center">
              <div className="text-4xl mb-2">😊</div>
              <h3 className="font-bold text-sm">Happiness Guaranteed</h3>
            </div>
          </div>
        </div>
      </section>


      {/* What Parents Say Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              What Parents Say
            </h2>
            <p className="text-lg text-gray-600">
              Real feedback from happy families
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <div className="bg-white rounded-lg p-6 shadow-lg">
              <p className="text-gray-700 mb-4 italic">
                "My daughter loves her personalized storybook! The quality is amazing and the customization was perfect."
              </p>
              <div className="font-semibold">Priya Sharma</div>
              <div className="text-gray-500 text-sm">Mumbai</div>
            </div>

            <div className="bg-white rounded-lg p-6 shadow-lg">
              <p className="text-gray-700 mb-4 italic">
                "The bag tags were a huge hit at school. All her friends want one too!"
              </p>
              <div className="font-semibold">Rahul Gupta</div>
              <div className="text-gray-500 text-sm">Delhi</div>
            </div>

            <div className="bg-white rounded-lg p-6 shadow-lg">
              <p className="text-gray-700 mb-4 italic">
                "Excellent customer service and the products arrived on time. Highly recommended!"
              </p>
              <div className="font-semibold">Anita Patel</div>
              <div className="text-gray-500 text-sm">Bangalore</div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Collections Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              Featured Collections
            </h2>
            <p className="text-lg text-gray-600">
              Discover our most loved collections, carefully curated to bring smiles to children's faces.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* School Supplies Collection */}
            <div className="bg-white rounded-lg p-6 shadow-lg">
              <div className="flex items-center mb-4">
                <span className="text-3xl mr-3">🎒</span>
                <div>
                  <h3 className="text-xl font-bold">School Supplies collection</h3>
                  <p className="text-gray-600">Magical personalized gifts for kids</p>
                </div>
              </div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-2xl">3 🎁</span>
                <span className="text-purple-600 font-semibold">School Supplies</span>
              </div>
              <p className="text-gray-700 mb-4">
                Back to School Essentials<br/>
                Get your child ready for school with personalized stationery, bags, and learning materials.
              </p>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">3 magical items</span>
                <Link href="/collections/school-supplies" className="text-purple-600 font-semibold hover:text-purple-800">
                  ✨ Explore
                </Link>
              </div>
            </div>

            {/* Story Books Collection */}
            <div className="bg-white rounded-lg p-6 shadow-lg">
              <div className="flex items-center mb-4">
                <span className="text-3xl mr-3">📚</span>
                <div>
                  <h3 className="text-xl font-bold">Story Books</h3>
                  <p className="text-gray-600">Magical Adventures</p>
                </div>
              </div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-2xl">3 🎁</span>
                <span className="text-purple-600 font-semibold">Story Books</span>
              </div>
              <p className="text-gray-700 mb-4">
                Turn your child into the hero of their own adventure with our beautifully illustrated, personalized storybooks.
              </p>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">3 magical items</span>
                <Link href="/collections/story-books" className="text-purple-600 font-semibold hover:text-purple-800">
                  ✨ Explore
                </Link>
              </div>
            </div>
          </div>

          <div className="text-center mt-8">
            <Link
              href="/collections"
              className="bg-purple-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-purple-700 transition-colors"
            >
              View All Collections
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
      <section className="py-16 bg-gradient-to-r from-purple-600 to-pink-600 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold mb-4">
            Ready to Create Magic?
          </h2>
          <p className="text-xl mb-8 opacity-90">
            Start personalizing gifts that will create unforgettable memories
          </p>
          <Link
            href="/collections"
            className="inline-flex items-center px-8 py-4 bg-white text-purple-600 font-bold text-lg rounded-2xl hover:bg-gray-100 transition-all duration-300 transform hover:scale-105 shadow-lg"
          >
            Start Shopping
            <ChevronRight className="ml-2 w-5 h-5" />
          </Link>
        </div>
      </section>
    </div>
  )
}