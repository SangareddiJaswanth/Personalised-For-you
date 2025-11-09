'use client'

import { notFound } from 'next/navigation'
import Image from 'next/image'
import { ShoppingCart, Heart, Star } from 'lucide-react'
import { useState, use } from 'react'
import { COLLECTIONS } from '@/lib/constants'
import CustomizationForm from '@/components/CustomizationForm'
import ProductPreview from '@/components/ProductPreview'
import { addToCart } from '@/lib/cart'
import { CustomizationData } from '@/types'

interface ProductPageProps {
  params: {
    slug: string
  }
}

export default function ProductPage({ params }: ProductPageProps) {
  const [customization, setCustomization] = useState<CustomizationData>({
    childName: '',
    childPhoto: null,
    selectedStyle: '',
    additionalNotes: '',
    theme: '',
    colors: {
      primary: '#ec4899',
      secondary: '#8b5cf6'
    }
  })

  // Find product across all collections
  let product = null
  for (const collection of COLLECTIONS) {
    const found = collection.products.find(p => p.product_item.slug === params.slug)
    if (found) {
      product = found.product_item
      break
    }
  }

  if (!product) {
    notFound()
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-8 lg:gap-12">
            {/* Left Column - Product Details */}
            <div className="space-y-6">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  {product.display_name}
                </h1>
                <p className="text-gray-600">{product.tail_name}</p>
              </div>

              {/* Rating */}
              <div className="flex items-center space-x-2">
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-5 h-5 ${
                        i < product.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-gray-600">
                  ({product.total_ratings} reviews)
                </span>
              </div>

              {/* Price */}
              <div className="flex items-center space-x-4">
                <span className="text-3xl font-bold text-gray-900">
                  ₹{product.selling_price}
                </span>
                {product.mrp > product.selling_price && (
                  <span className="text-xl text-gray-500 line-through">
                    ₹{product.mrp}
                  </span>
                )}
                {product.offer_message && (
                  <span className="bg-red-500 text-white px-3 py-1 rounded-full text-sm font-semibold">
                    {product.offer_message}
                  </span>
                )}
              </div>

              {/* Processing Time */}
              <div className="text-gray-600">
                <strong>Processing Time:</strong> {product.processing_time.message}
              </div>

              {/* COD Info */}
              <div className="text-gray-600">
                <strong>Cash on Delivery:</strong> {product.enable_cod ? 'Available' : 'Not Available'}
              </div>

              {/* Actions */}
              <div className="flex space-x-4">
                <button
                  onClick={() => {
                    addToCart(product, customization);
                    alert('Product added to cart successfully!');
                  }}
                  className="flex-1 bg-pink-600 text-white py-3 px-6 rounded-md hover:bg-pink-700 transition-colors duration-200 flex items-center justify-center space-x-2 border-2 border-pink-600"
                >
                  <ShoppingCart className="w-5 h-5" />
                  <span>Add to Cart</span>
                </button>
                <button className="p-3 border-2 border-gray-300 rounded-md hover:bg-gray-50 transition-colors duration-200 bg-white">
                  <Heart className="w-5 h-5 text-gray-600" />
                </button>
              </div>
            </div>

            {/* Right Column - Product Preview */}
            <div>
              <ProductPreview
                product={product}
                customization={customization}
              />
            </div>
          </div>

          {/* Customization Form - Full Width */}
          <div className="px-8 pb-8">
            <CustomizationForm
              product={product}
              onCustomizationChange={setCustomization}
            />
          </div>

          {/* Product Features - Full Width */}
          <div className="px-8 pb-8 space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">
              Product Details
            </h3>

            {product.slug === 'customised-bag-tags-with-child-cartoonised-photo-and-name' && (
              <div className="space-y-3">
                <p className="text-gray-600">
                  Customised labels with a cartoonised picture of your child, name, class and school. Includes 24 book labels + 16 stationery labels.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center space-x-2 text-green-600">
                    <span className="text-lg">🚚</span>
                    <span className="font-medium">All India FREE Shipping</span>
                  </div>
                  <div className="flex items-center space-x-2 text-orange-600">
                    <span className="text-lg">⏰</span>
                    <span className="font-medium">Only Limited Orders Daily</span>
                  </div>
                  <div className="flex items-center space-x-2 text-blue-600">
                    <span className="text-lg">🖨️</span>
                    <span className="font-medium">Printing & Dispatch in 1-3 Working Days</span>
                  </div>
                  <div className="flex items-center space-x-2 text-purple-600">
                    <span className="text-lg">🎨</span>
                    <span className="font-medium">Choose Upto 4 Theme</span>
                  </div>
                </div>

                <div className="bg-blue-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-gray-900 mb-2">What's Included:</h4>
                  <ul className="text-gray-600 space-y-1">
                    <li>• 24 Custom Book Labels</li>
                    <li>• 16 Stationery Labels</li>
                    <li>• Cartoonised Photo of Your Child</li>
                    <li>• Child's Name, Class & School</li>
                    <li>• Multiple Theme Options</li>
                  </ul>
                </div>
              </div>
            )}

            {product.slug === 'doms-personalised-pencils-with-names' && (
              <div className="space-y-3">
                <p className="text-gray-600">
                  High-quality Doms pencils personalized with your child's name. Perfect for school use with a professional finish.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center space-x-2 text-green-600">
                    <span className="text-lg">🚚</span>
                    <span className="font-medium">All India FREE Shipping</span>
                  </div>
                  <div className="flex items-center space-x-2 text-orange-600">
                    <span className="text-lg">⏰</span>
                    <span className="font-medium">Only Limited Orders Daily</span>
                  </div>
                  <div className="flex items-center space-x-2 text-blue-600">
                    <span className="text-lg">🖨️</span>
                    <span className="font-medium">Printing & Dispatch in 2-5 Working Days</span>
                  </div>
                  <div className="flex items-center space-x-2 text-purple-600">
                    <span className="text-lg">✏️</span>
                    <span className="font-medium">Premium Quality Pencils</span>
                  </div>
                </div>

                <div className="bg-green-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-gray-900 mb-2">Features:</h4>
                  <ul className="text-gray-600 space-y-1">
                    <li>• Set of 10 Premium Pencils</li>
                    <li>• Child's Name Engraved</li>
                    <li>• Smooth Writing Experience</li>
                    <li>• Perfect for School Use</li>
                    <li>• Eco-friendly Packaging</li>
                  </ul>
                </div>
              </div>
            )}

            {product.slug === 'caricature-note-books' && (
              <div className="space-y-3">
                <p className="text-gray-600">
                  Beautiful caricature notebooks featuring your child's photo and name. Set of 3 notebooks perfect for school and home use.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center space-x-2 text-green-600">
                    <span className="text-lg">🚚</span>
                    <span className="font-medium">All India FREE Shipping</span>
                  </div>
                  <div className="flex items-center space-x-2 text-orange-600">
                    <span className="text-lg">⏰</span>
                    <span className="font-medium">Only Limited Orders Daily</span>
                  </div>
                  <div className="flex items-center space-x-2 text-blue-600">
                    <span className="text-lg">🖨️</span>
                    <span className="font-medium">Printing & Dispatch in 1-3 Working Days</span>
                  </div>
                  <div className="flex items-center space-x-2 text-purple-600">
                    <span className="text-lg">📓</span>
                    <span className="font-medium">Set of 3 Notebooks</span>
                  </div>
                </div>

                <div className="bg-yellow-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-gray-900 mb-2">What's Included:</h4>
                  <ul className="text-gray-600 space-y-1">
                    <li>• 3 Beautiful Notebooks</li>
                    <li>• Caricature Photo Design</li>
                    <li>• Child's Name on Cover</li>
                    <li>• 120 Pages Each</li>
                    <li>• Perfect for School Notes</li>
                  </ul>
                </div>
              </div>
            )}

            {/* Default description for other products */}
            {!['customised-bag-tags-with-child-cartoonised-photo-and-name', 'doms-personalised-pencils-with-names', 'caricature-note-books'].includes(product.slug) && (
              <p className="text-gray-600">
                This personalized product is perfect for kids and makes a wonderful gift.
                Customize it with your child's name and favorite designs to create something truly special.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}