import Header from '@/components/Header'
import Footer from '@/components/Footer'

export default function PortalLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-pink-50">
      <Header />
      <main className="flex-1 px-4 sm:px-6 lg:px-8 py-8 max-w-7xl mx-auto">
        <div className="animate-bounce-in">
          {children}
        </div>
      </main>
      <Footer />
    </div>
  )
}