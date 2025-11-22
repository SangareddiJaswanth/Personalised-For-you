'use client'

import Link from 'next/link'
import { ShoppingCart, Menu, X, User } from 'lucide-react'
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

    const token = localStorage.getItem('token')
    const userData = localStorage.getItem('user')
    if (token && userData) {
      setUser(JSON.parse(userData))
    }

    const handleCartChange = () => {
      setCartCount(getCartItemCount())
    }

    window.addEventListener('cartUpdated', handleCartChange)
    return () => window.removeEventListener('cartUpdated', handleCartChange)
  }, [])

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen)
  const handleLoginSuccess = (userData: any) => setUser(userData)

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
  }

  return (
    <header className="bg-white/95 backdrop-blur-sm border-b border-gray-100 sticky top-0 z-50">

      {/* Promotion Strip */}
      <div className="overflow-hidden bg-[#7B3F9B] text-white py-3 text-xs font-medium">
        <div className="marquee-track flex whitespace-nowrap animate-marquee">
          <span className="px-8">
            FREE SHIPPING on orders above ₹999 • Use code: SOPUTLY10 for 10% OFF • All India Delivery
          </span>
          <span className="px-8">
            FREE SHIPPING on orders above ₹999 • Use code: SOPUTLY10 for 10% OFF • All India Delivery
          </span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">

          {/* Logo */}
          <Link href="/" className="flex items-center group p-2">
            <span className="text-xl md:text-2xl font-bold text-black group-hover:animate-wiggle">Soputly</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex space-x-10 items-center">
            <Link href="/" className="text-blue-600 hover:text-blue-800 text-base font-medium uppercase">Home</Link>
            <Link href="/collections/story-books" className="text-blue-600 hover:text-blue-800 text-base font-medium uppercase">Story Books</Link>
            <Link href="/collections/school-supplies" className="text-blue-600 hover:text-blue-800 text-base font-medium uppercase">School Supplies</Link>
            <Link href="/collections" className="text-blue-600 hover:text-blue-800 text-base font-medium uppercase">All Products</Link>
            <Link href="/testimonials" className="text-blue-600 hover:text-blue-800 text-base font-medium uppercase">Reviews</Link>
          </nav>

          {/* User + Cart + Mobile Menu */}
          <div className="flex items-center space-x-6">

            {/* User Account */}
            {user ? (
              <div className="relative group">
                <button className="flex items-center space-x-2 p-2 text-gray-900">
                  <User className="h-4 w-4" />
                  <span className="hidden md:block text-xs font-medium uppercase">
                    {user.name || `User ${user.phone?.slice(-4)}`}
                  </span>
                </button>

                {/* Dropdown */}
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                  <div className="px-4 py-2 border-b">
                    <p className="text-sm font-medium text-gray-900">{user.name}</p>
                    <p className="text-xs text-gray-500">{user.phone}</p>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                  >
                    Logout
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setIsLoginModalOpen(true)}
                className="flex items-center space-x-2 p-2 text-gray-900"
              >
                <User className="h-4 w-4" />
                <span className="hidden md:block text-sm font-medium uppercase">Login</span>
              </button>
            )}

            {/* Cart */}
            <Link href="/cart" className="relative inline-block p-2 text-pink-500 hover:text-pink-600">
              <ShoppingCart className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-black text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              )}
            </Link>

            {/* Mobile Menu Button */}
            <button className="md:hidden p-2 text-gray-900" onClick={toggleMenu}>
              {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden border-t py-4 bg-white">
            <nav className="flex flex-col space-y-2 px-4">
              <Link href="/" className="py-3 px-4 rounded-lg hover:bg-gray-50" onClick={() => setIsMenuOpen(false)}>🏠 Home</Link>
              <Link href="/collections/story-books" className="py-3 px-4 rounded-lg hover:bg-gray-50" onClick={() => setIsMenuOpen(false)}>📚 Story Books</Link>
              <Link href="/collections/school-supplies" className="py-3 px-4 rounded-lg hover:bg-gray-50" onClick={() => setIsMenuOpen(false)}>🎒 School Supplies</Link>
              <Link href="/collections" className="py-3 px-4 rounded-lg hover:bg-gray-50" onClick={() => setIsMenuOpen(false)}>🛍️ All Products</Link>
              <Link href="/testimonials" className="py-3 px-4 rounded-lg hover:bg-gray-50" onClick={() => setIsMenuOpen(false)}>⭐ Reviews</Link>
              <Link href="/cart" className="py-3 px-4 rounded-lg hover:bg-gray-50" onClick={() => setIsMenuOpen(false)}>🛒 Cart ({cartCount})</Link>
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
