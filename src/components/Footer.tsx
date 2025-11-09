import Link from 'next/link'
import { Heart, Facebook, Instagram, Twitter, Mail, Phone, MapPin } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-gradient-to-br from-blue-50 via-white to-pink-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 border-t-2 border-primary/20 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          {/* Company Info */}
          <div className="col-span-1 md:col-span-2 lg:col-span-2">
            <div className="flex items-center mb-4">
              <Heart className="h-8 w-8 text-primary mr-2 animate-pulse" />
              <h3 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                TADA KIDS
              </h3>
            </div>
            <p className="text-foreground/80 mb-6 text-base md:text-lg leading-relaxed">
              ✨ Creating magical, personalized gifts for the kids in your life! From custom storybooks to adorable stickers, we make every moment special. 🎨✨
            </p>
            <div className="flex flex-wrap gap-4 mb-6">
              <a
                href="#"
                className="flex items-center space-x-2 text-foreground/70 hover:text-primary transition-all duration-200 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-lg p-2"
                aria-label="Follow us on Facebook"
              >
                <Facebook className="h-5 w-5" />
                <span className="text-sm font-medium">Facebook</span>
              </a>
              <a
                href="#"
                className="flex items-center space-x-2 text-foreground/70 hover:text-primary transition-all duration-200 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-lg p-2"
                aria-label="Follow us on Instagram"
              >
                <Instagram className="h-5 w-5" />
                <span className="text-sm font-medium">Instagram</span>
              </a>
              <a
                href="#"
                className="flex items-center space-x-2 text-foreground/70 hover:text-primary transition-all duration-200 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-lg p-2"
                aria-label="Follow us on Twitter"
              >
                <Twitter className="h-5 w-5" />
                <span className="text-sm font-medium">Twitter</span>
              </a>
            </div>
            <div className="space-y-2 text-sm text-foreground/70">
              <div className="flex items-center space-x-2">
                <Mail className="h-4 w-4 text-primary" />
                <span>hello@tadakids.com</span>
              </div>
              <div className="flex items-center space-x-2">
                <Phone className="h-4 w-4 text-primary" />
                <span>+1 (555) 123-KIDS</span>
              </div>
              <div className="flex items-center space-x-2">
                <MapPin className="h-4 w-4 text-primary" />
                <span>Magical Gifts Inc.</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-bold text-foreground mb-6 text-lg flex items-center">
              <span className="mr-2">🚀</span> Quick Links
            </h4>
            <nav>
              <ul className="space-y-3" role="list">
                <li>
                  <Link
                    href="/"
                    className="text-foreground/80 hover:text-primary transition-all duration-200 hover:translate-x-1 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-lg px-2 py-1 block"
                  >
                    🏠 Home
                  </Link>
                </li>
                <li>
                  <Link
                    href="/collections"
                    className="text-foreground/80 hover:text-primary transition-all duration-200 hover:translate-x-1 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-lg px-2 py-1 block"
                  >
                    🎨 Collections
                  </Link>
                </li>
                <li>
                  <Link
                    href="/testimonials"
                    className="text-foreground/80 hover:text-primary transition-all duration-200 hover:translate-x-1 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-lg px-2 py-1 block"
                  >
                    ⭐ Reviews
                  </Link>
                </li>
                <li>
                  <Link
                    href="/cart"
                    className="text-foreground/80 hover:text-primary transition-all duration-200 hover:translate-x-1 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-lg px-2 py-1 block"
                  >
                    🛒 Cart
                  </Link>
                </li>
              </ul>
            </nav>
          </div>

          {/* Support */}
          <div>
            <h4 className="font-bold text-foreground mb-6 text-lg flex items-center">
              <span className="mr-2">💝</span> Support
            </h4>
            <nav>
              <ul className="space-y-3" role="list">
                <li>
                  <Link
                    href="/contact"
                    className="text-foreground/80 hover:text-primary transition-all duration-200 hover:translate-x-1 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-lg px-2 py-1 block"
                  >
                    📞 Contact Us
                  </Link>
                </li>
                <li>
                  <Link
                    href="/shipping"
                    className="text-foreground/80 hover:text-primary transition-all duration-200 hover:translate-x-1 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-lg px-2 py-1 block"
                  >
                    🚚 Shipping Info
                  </Link>
                </li>
                <li>
                  <Link
                    href="/returns"
                    className="text-foreground/80 hover:text-primary transition-all duration-200 hover:translate-x-1 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-lg px-2 py-1 block"
                  >
                    ↩️ Returns
                  </Link>
                </li>
                <li>
                  <Link
                    href="/faq"
                    className="text-foreground/80 hover:text-primary transition-all duration-200 hover:text-accent transition-all duration-200 hover:translate-x-1 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-lg px-2 py-1 block"
                  >
                    ❓ FAQ
                  </Link>
                </li>
              </ul>
            </nav>
          </div>
        </div>

        <div className="border-t border-primary/20 mt-12 pt-8 text-center">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <p className="text-foreground/70 text-sm md:text-base">
              © 2024 TADA KIDS. Made with ❤️ for magical moments. All rights reserved.
            </p>
            <div className="flex items-center space-x-4 text-sm text-foreground/60">
              <Link href="/privacy" className="hover:text-primary transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded px-2 py-1">
                Privacy Policy
              </Link>
              <Link href="/terms" className="hover:text-primary transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded px-2 py-1">
                Terms of Service
              </Link>
            </div>
          </div>
          <div className="mt-6 text-center">
            <p className="text-foreground/50 text-xs animate-pulse">
              ✨ Bringing joy to kids everywhere! ✨
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}