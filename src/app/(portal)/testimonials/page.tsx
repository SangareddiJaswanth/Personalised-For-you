'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Star, Heart, MessageCircle, ThumbsUp, ChevronLeft, ChevronRight } from 'lucide-react'
import { Testimonial, ApiResponse } from '@/types'

export default function TestimonialsPage() {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([])
  const [loading, setLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [filter, setFilter] = useState<'all' | 'published' | 'verified'>('published')

  useEffect(() => {
    fetchTestimonials()
  }, [currentPage, filter])

  const fetchTestimonials = async () => {
    try {
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: '12',
        published: filter === 'published' ? 'true' : '',
        verified: filter === 'verified' ? 'true' : ''
      })

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/testimonials?${params}`)
      if (response.ok) {
        const data: ApiResponse<Testimonial[]> = await response.json()
        setTestimonials(data.data || [])
        setTotalPages(data.pagination?.totalPages || 1)
      }
    } catch (error) {
      console.error('Error fetching testimonials:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleHelpful = async (testimonialId: string) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/testimonials/${testimonialId}/helpful`, {
        method: 'POST'
      })
      if (response.ok) {
        // Refresh testimonials to show updated helpful count
        fetchTestimonials()
      }
    } catch (error) {
      console.error('Error marking testimonial as helpful:', error)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50">
      {/* Header */}
      <section className="relative overflow-hidden bg-gradient-to-r from-pink-400 via-purple-500 to-blue-500 text-white py-20">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="relative container mx-auto px-4 text-center">
          <h1 className="text-4xl lg:text-6xl font-bold mb-4">
            Customer Moments
          </h1>
          <p className="text-xl lg:text-2xl opacity-90 max-w-3xl mx-auto">
            Real stories from families who have experienced the magic of personalized gifts
          </p>
        </div>
      </section>

      {/* Filter Tabs */}
      <section className="py-8 bg-white border-b">
        <div className="container mx-auto px-4">
          <div className="flex justify-center space-x-4">
            {[
              { key: 'published', label: 'Published Reviews' },
              { key: 'verified', label: 'Verified Purchases' },
              { key: 'all', label: 'All Testimonials' }
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => {
                  setFilter(tab.key as any)
                  setCurrentPage(1)
                }}
                className={`px-6 py-3 rounded-2xl font-semibold transition-all ${
                  filter === tab.key
                    ? 'bg-purple-600 text-white shadow-lg'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Grid */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          {loading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[...Array(9)].map((_, i) => (
                <div key={i} className="bg-white rounded-2xl p-6 shadow-lg animate-pulse">
                  <div className="h-4 bg-gray-200 rounded mb-4"></div>
                  <div className="h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded"></div>
                </div>
              ))}
            </div>
          ) : testimonials.length === 0 ? (
            <div className="text-center py-16">
              <MessageCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-gray-600 mb-2">No testimonials found</h3>
              <p className="text-gray-500">Check back later for customer stories!</p>
            </div>
          ) : (
            <>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {testimonials.map((testimonial) => (
                  <div key={testimonial.id} className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300">
                    {/* Customer Avatar and Info */}
                    <div className="flex items-center mb-4">
                      <div className="w-12 h-12 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full flex items-center justify-center text-white font-bold text-lg mr-4">
                        {testimonial.customerName.charAt(0)}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-bold text-gray-900">{testimonial.customerName}</h4>
                        <div className="flex items-center">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`w-4 h-4 ${i < testimonial.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
                            />
                          ))}
                          {testimonial.isVerified && (
                            <span className="ml-2 text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                              Verified Purchase
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Testimonial Content */}
                    <h5 className="font-semibold text-gray-900 mb-2">{testimonial.title}</h5>
                    <p className="text-gray-600 mb-4 line-clamp-4">{testimonial.content}</p>

                    {/* Images/Videos */}
                    {testimonial.images && testimonial.images.length > 0 && (
                      <div className="grid grid-cols-2 gap-2 mb-4">
                        {testimonial.images.slice(0, 4).map((image: string, index: number) => (
                          <div key={index} className="relative h-20 rounded-lg overflow-hidden">
                            <Image
                              src={image}
                              alt={`Testimonial image ${index + 1}`}
                              fill
                              className="object-cover"
                            />
                          </div>
                        ))}
                        {testimonial.images.length > 4 && (
                          <div className="relative h-20 bg-gray-100 rounded-lg flex items-center justify-center">
                            <span className="text-gray-500 text-sm">+{testimonial.images.length - 4} more</span>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Product Info */}
                    {testimonial.product && (
                      <div className="text-sm text-purple-600 font-medium mb-4">
                        Product: {testimonial.product.name}
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex items-center justify-between pt-4 border-t">
                      <button
                        onClick={() => handleHelpful(testimonial.id)}
                        className="flex items-center space-x-1 text-gray-500 hover:text-purple-600 transition-colors"
                      >
                        <ThumbsUp className="w-4 h-4" />
                        <span className="text-sm">{testimonial.helpful || 0}</span>
                      </button>
                      <div className="text-xs text-gray-400">
                        {new Date(testimonial.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-center items-center space-x-4 mt-12">
                  <button
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>

                  <div className="flex space-x-2">
                    {[...Array(totalPages)].map((_, i) => {
                      const page = i + 1
                      if (
                        page === 1 ||
                        page === totalPages ||
                        (page >= currentPage - 1 && page <= currentPage + 1)
                      ) {
                        return (
                          <button
                            key={page}
                            onClick={() => setCurrentPage(page)}
                            className={`px-4 py-2 rounded-lg ${
                              currentPage === page
                                ? 'bg-purple-600 text-white'
                                : 'border border-gray-300 hover:bg-gray-50'
                            }`}
                          >
                            {page}
                          </button>
                        )
                      } else if (page === currentPage - 2 || page === currentPage + 2) {
                        return <span key={page} className="px-2">...</span>
                      }
                      return null
                    })}
                  </div>

                  <button
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-16 bg-gradient-to-r from-purple-600 to-pink-600 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold mb-4">
            Share Your Story
          </h2>
          <p className="text-xl mb-8 opacity-90">
            Have you experienced the magic of personalized gifts? We'd love to hear from you!
          </p>
          <Link
            href="/testimonials/submit"
            className="inline-flex items-center px-8 py-4 bg-white text-purple-600 font-bold text-lg rounded-2xl hover:bg-gray-100 transition-all duration-300 transform hover:scale-105 shadow-lg"
          >
            <Heart className="mr-2 w-5 h-5" />
            Share Your Experience
          </Link>
        </div>
      </section>
    </div>
  )
}