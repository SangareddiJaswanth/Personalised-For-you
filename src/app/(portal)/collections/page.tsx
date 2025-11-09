import CollectionCard from '@/components/CollectionCard'
import { COLLECTIONS } from '@/lib/constants'

export const metadata = {
  title: 'Collections | TADA KIDS',
  description: 'Explore our curated collections of personalized gifts for kids. Find the perfect gift for every occasion.',
}

export default function CollectionsPage() {
  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Our Collections
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Discover our carefully curated collections of personalized gifts for kids.
            Each collection is designed to bring joy and create lasting memories.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {COLLECTIONS.map((collection) => (
            <CollectionCard key={collection.id} collection={collection} />
          ))}
        </div>
      </div>
    </div>
  )
}