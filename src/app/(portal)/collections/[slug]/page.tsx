'use client'

import { notFound } from 'next/navigation'
import ProductCard from '@/components/ProductCard'
import { COLLECTIONS } from '@/lib/constants'
import { Filter, SortAsc } from 'lucide-react'
import { useState, use } from 'react'

interface CollectionPageProps {
  params: Promise<{
    slug: string
  }>
}


export default function CollectionPage({ params }: CollectionPageProps) {
  const { slug } = use(params)
  const collection = COLLECTIONS.find(c => c.slug === slug)
  const [sortBy, setSortBy] = useState('priority')
  const [filterBy, setFilterBy] = useState('all')

  if (!collection) {
    notFound()
  }

  // Sort products
  const sortedProducts = [...collection.products].sort((a, b) => {
    switch (sortBy) {
      case 'price-low':
        return a.product_item.selling_price - b.product_item.selling_price
      case 'price-high':
        return b.product_item.selling_price - a.product_item.selling_price
      case 'rating':
        return b.product_item.rating - a.product_item.rating
      case 'name':
        return a.product_item.display_name.localeCompare(b.product_item.display_name)
      default: // priority
        return a.priority - b.priority
    }
  })

  // Filter products
  const filteredProducts = sortedProducts.filter(product => {
    switch (filterBy) {
      case 'in-stock':
        return product.product_item.status === 'active'
      case 'offer':
        return product.product_item.offer_message && product.product_item.offer_message.length > 0
      case 'cod':
        return product.product_item.enable_cod
      default:
        return true
    }
  })

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Collection Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            {collection.name}
          </h1>
          {collection.sub_name && (
            <p className="text-lg text-gray-600 mb-4">{collection.sub_name}</p>
          )}
          <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-4">
            {collection.description}
          </p>
          {/* Top Promotion Strip */}
          <div className="bg-gradient-to-r from-purple-600 to-purple-700 border-2 border-purple-800 rounded-lg p-4 mb-6 shadow-lg animate-pulse">
            <p className="text-lg text-white font-bold text-center">
              🎉 Special Offer: Use coupon code <span className="bg-purple-800 text-white px-2 py-1 rounded font-bold">SAVE10</span> for 10% off on orders above ₹500! 🎉
            </p>
          </div>

          <div className="bg-gradient-to-r from-purple-100 to-purple-200 border border-purple-300 rounded-lg p-4 inline-block">
            <p className="text-sm text-purple-800 font-medium">
              🎟️ Use coupon code <span className="font-bold text-purple-900">SAVE10</span> for 10% off on orders above ₹500!
            </p>
          </div>
        </div>

        {/* Filters and Sort */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 space-y-4 sm:space-y-0">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Filter className="w-4 h-4 text-gray-500" />
              <span className="text-sm font-medium text-gray-700">Filter:</span>
              <select
                value={filterBy}
                onChange={(e) => setFilterBy(e.target.value)}
                className="px-3 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-pink-500"
              >
                <option value="all">All Products</option>
                <option value="in-stock">In Stock</option>
                <option value="offer">Special Offers</option>
                <option value="cod">Cash on Delivery</option>
              </select>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <SortAsc className="w-4 h-4 text-gray-500" />
            <span className="text-sm font-medium text-gray-700">Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-pink-500"
            >
              <option value="priority">Featured</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="name">Name A-Z</option>
            </select>
          </div>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product.product_item} />
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-600 text-lg">
              No products found matching your criteria.
            </p>
          </div>
        )}

        {collection.products.length > 0 && filteredProducts.length > 0 && (
          <div className="mt-8 text-center text-sm text-gray-500">
            Showing {filteredProducts.length} of {collection.products.length} products
          </div>
        )}
      </div>
    </div>
  )
}
