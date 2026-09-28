'use client'

import Image from 'next/image'

interface Service {
  id: number
  title: string
  shortDescription: string
  longDescription: string
  category: string
  duration: string
  image: string
}

interface ServiceCardProps {
  service: Service
}

export default function ServiceCard({ service }: ServiceCardProps) {
  return (
    <div className="card h-full flex flex-col overflow-hidden hover:shadow-xl transition-shadow" role="article">
      {/* Image Section */}
      <div className="relative w-full h-48 bg-gray-100 overflow-hidden">
        <Image
          src={service.image}
          alt={service.title}
          fill
          className="object-cover w-full h-full hover:scale-105 transition-transform duration-300"
          priority={false}
        />
      </div>

      {/* Content Section */}
      <div className="p-6 flex flex-col flex-grow">
        <div className="mb-3">
          <span className="inline-block px-3 py-1 bg-primary-100 text-primary-700 text-xs font-semibold rounded-full capitalize">
            {service.category}
          </span>
        </div>

        <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-2">
          {service.title}
        </h3>

        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
          {service.shortDescription}
        </p>

        <p className="text-gray-600 text-sm leading-relaxed flex-grow mb-4">
          {service.longDescription}
        </p>

        <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>Duration: {service.duration}</span>
        </div>

        <button className="btn-primary w-full text-center py-2.5 rounded-lg font-medium">
          Learn More
        </button>
      </div>
    </div>
  )
}
