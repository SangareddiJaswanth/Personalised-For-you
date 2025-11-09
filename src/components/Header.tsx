'use client'

import Link from 'next/link'
import { ShoppingCart, Menu, X, Heart, User } from 'lucide-react'
import { useState, useEffect } from 'react'
import { getCartItemCount } from '@/lib/cart'
import AuthModal from './AuthModal'

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [cartCount, setCartCount] = useState(0)
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false)
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    setCartCount(getCartItemCount())

    // Check if user is logged in
    const token = localStorage.getItem('token')
    const userData = localStorage.getItem('user')
    if (token && userData) {
      setUser(JSON.parse(userData))
    }

    // Listen for cart changes
    const handleCartChange = () => {
      setCartCount(getCartItemCount())
    }

    window.addEventListener('cartUpdated', handleCartChange)
    return () => window.removeEventListener('cartUpdated', handleCartChange)
  }, [])

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen)

  const handleLoginSuccess = (userData: any) => {
    setUser(userData)
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
  }

  // Always show navigation on home page and other pages
  const showNavigation = true

  return (
    <header className="bg-white/95 backdrop-blur-sm border-b border-gray-100 sticky top-0 z-50">
      {/* Promotion Strip */}
      <div className="text-white py-2 text-xs font-medium overflow-hidden" style={{ backgroundColor: '#7B3F9B' }}>
        <div className="animate-marquee whitespace-nowrap">
          <span className="inline-block px-8">FREE SHIPPING on orders above ₹999 • Use code: TADAKIDS10 for 10% off • All India Delivery</span>
          <span className="inline-block px-8">FREE SHIPPING on orders above ₹999 • Use code: TADAKIDS10 for 10% off • All India Delivery</span>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center group focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-lg p-2"
            aria-label="Tada Kids Home"
          >
            <span className="text-xl md:text-2xl font-bold text-black group-hover:animate-wiggle">
              TADA Kids
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex space-x-8 items-center" role="navigation" aria-label="Main navigation">
            <Link
              href="/"
              className="text-gray-900 hover:text-black transition-colors duration-200 font-medium text-sm tracking-wide uppercase"
            >
              Home
            </Link>
            <Link
              href="/collections/story-books"
              className="text-gray-900 hover:text-black transition-colors duration-200 font-medium text-sm tracking-wide uppercase"
            >
              Story Books
            </Link>
            <Link
              href="/collections/school-supplies"
              className="text-gray-900 hover:text-black transition-colors duration-200 font-medium text-sm tracking-wide uppercase"
            >
              School Supplies
            </Link>
            <Link
              href="/collections"
              className="text-gray-900 hover:text-black transition-colors duration-200 font-medium text-sm tracking-wide uppercase"
            >
              All Products
            </Link>
            <Link
              href="/testimonials"
              className="text-gray-900 hover:text-black transition-colors duration-200 font-medium text-sm tracking-wide uppercase"
            >
              Reviews
            </Link>
          </nav>

          {/* User Account, Cart and Mobile Menu */}
          <div className="flex items-center space-x-6">
            {/* User Account */}
            {user ? (
              <div className="relative group">
                <button className="flex items-center space-x-2 p-2 text-gray-900 hover:text-black transition-colors duration-200">
                  <User className="h-4 w-4" />
                  <span className="hidden md:block text-xs font-medium tracking-wide uppercase">
                    {user.name || `User ${user.phone?.slice(-4)}`}
                  </span>
                </button>
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                  <div className="px-4 py-2 border-b border-gray-100">
                    <p className="text-sm font-medium text-gray-900">{user.name}</p>
                    <p className="text-xs text-gray-500">{user.phone}</p>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    Logout
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setIsLoginModalOpen(true)}
                className="flex items-center space-x-2 p-2 text-gray-900 hover:text-black transition-colors duration-200"
              >
                <User className="h-4 w-4" />
                <span className="hidden md:block text-xs font-medium tracking-wide uppercase">Login</span>
              </button>
            )}

            <Link
              href="/cart"
              className="relative inline-block p-2 text-gray-900 hover:text-black transition-colors duration-200"
              aria-label={`Shopping cart with ${cartCount} items`}
            >
              <ShoppingCart className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-black text-white text-xs font-medium rounded-full h-4 w-4 flex items-center justify-center text-[10px]">
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              )}
            </Link>

            {/* Mobile menu button */}
            <button
              className="md:hidden p-2 text-gray-900 hover:text-black transition-colors duration-200"
              onClick={toggleMenu}
              aria-expanded={isMenuOpen}
              aria-label="Toggle mobile menu"
            >
              {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden border-t border-gray-200 py-4 bg-white">
            <nav className="flex flex-col space-y-2 px-4" role="navigation" aria-label="Mobile navigation">
              <Link
                href="/"
                className="text-gray-700 hover:text-pink-600 transition-colors duration-200 font-medium text-base py-3 px-4 rounded-lg hover:bg-gray-50"
                onClick={() => setIsMenuOpen(false)}
              >
                🏠 Home
              </Link>
              <Link
                href="/collections/story-books"
                className="text-gray-700 hover:text-pink-600 transition-colors duration-200 font-medium text-base py-3 px-4 rounded-lg hover:bg-gray-50"
                onClick={() => setIsMenuOpen(false)}
              >
                📚 Story Books
              </Link>
              <Link
                href="/collections/school-supplies"
                className="text-gray-700 hover:text-pink-600 transition-colors duration-200 font-medium text-base py-3 px-4 rounded-lg hover:bg-gray-50"
                onClick={() => setIsMenuOpen(false)}
              >
                🎒 School Supplies
              </Link>
              <Link
                href="/collections"
                className="text-gray-700 hover:text-pink-600 transition-colors duration-200 font-medium text-base py-3 px-4 rounded-lg hover:bg-gray-50"
                onClick={() => setIsMenuOpen(false)}
              >
                🛍️ All Products
              </Link>
              <Link
                href="/testimonials"
                className="text-gray-700 hover:text-pink-600 transition-colors duration-200 font-medium text-base py-3 px-4 rounded-lg hover:bg-gray-50"
                onClick={() => setIsMenuOpen(false)}
              >
                ⭐ Reviews
              </Link>
              <Link
                href="/cart"
                className="text-gray-700 hover:text-pink-600 transition-colors duration-200 font-medium text-base py-3 px-4 rounded-lg hover:bg-gray-50"
                onClick={() => setIsMenuOpen(false)}
              >
                🛒 Cart ({cartCount})
              </Link>
            </nav>
          </div>
        )}

        {/* Auth Modal */}
        <AuthModal
          isOpen={isLoginModalOpen}
          onClose={() => setIsLoginModalOpen(false)}
          onSuccess={handleLoginSuccess}
        />
      </div>
    </header>
  )
}