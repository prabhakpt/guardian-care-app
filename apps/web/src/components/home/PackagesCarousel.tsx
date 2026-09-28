import Link from 'next/link'

interface Package {
  id: string
  title: string
  description: string
  price_cents: number
  currency: string
  duration_days: number
  includes: {
    descriptions?: string[]
  }
}

// Mock data - will be replaced with API call
const mockPackages: Package[] = [
  {
    id: '1',
    title: 'Monthly Care Package',
    description: 'Complete care package for one month',
    price_cents: 500000,
    currency: 'INR',
    duration_days: 30,
    includes: {
      descriptions: [
        'Daily health consultation',
        'Daily helper service (2 hours)',
        'Medication reminders',
        'Emergency support'
      ]
    }
  },
  {
    id: '2',
    title: 'Quarterly Care Package',
    description: 'Three months of comprehensive care',
    price_cents: 1350000,
    currency: 'INR',
    duration_days: 90,
    includes: {
      descriptions: [
        'All monthly features',
        'Weekly physiotherapy sessions',
        'Nutrition planning',
        'Priority emergency support'
      ]
    }
  },
  {
    id: '3',
    title: 'Annual Care Package',
    description: 'Year-long premium care package',
    price_cents: 4800000,
    currency: 'INR',
    duration_days: 365,
    includes: {
      descriptions: [
        'All quarterly features',
        'Priority service booking',
        'Dedicated care coordinator',
        'Family health reports',
        'Home health equipment support'
      ]
    }
  }
]

function formatPrice(cents: number, currency: string): string {
  const amount = cents / 100
  if (currency === 'INR') {
    return `₹${amount.toLocaleString('en-IN')}`
  }
  return `${currency} ${amount.toLocaleString()}`
}

export default function PackagesCarousel() {
  return (
    <section className="section-padding bg-white" aria-label="Packages">
      <div className="container mx-auto">
        <h2 className="text-3xl md:text-4xl font-bold text-center text-gray-900 mb-4">
          Choose Your Package
        </h2>
        <p className="text-xl text-center text-gray-600 mb-12">
          Flexible plans to suit your needs
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {mockPackages.map((pkg) => (
            <div 
              key={pkg.id} 
              className="card flex flex-col hover:scale-105 transition-transform duration-200"
              role="article"
            >
              <div className="flex-grow">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">
                  {pkg.title}
                </h3>
                <p className="text-gray-600 mb-4">
                  {pkg.description}
                </p>
                <div className="text-3xl font-bold text-primary-600 mb-6">
                  {formatPrice(pkg.price_cents, pkg.currency)}
                  <span className="text-lg font-normal text-gray-600">
                    /{pkg.duration_days === 30 ? 'month' : pkg.duration_days === 90 ? 'quarter' : 'year'}
                  </span>
                </div>
                
                <ul className="space-y-2 mb-6">
                  {pkg.includes.descriptions?.map((item, index) => (
                    <li key={index} className="flex items-start">
                      <svg 
                        className="w-5 h-5 text-primary-600 mr-2 mt-0.5 flex-shrink-0" 
                        fill="currentColor" 
                        viewBox="0 0 20 20"
                        aria-hidden="true"
                      >
                        <path 
                          fillRule="evenodd" 
                          d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" 
                          clipRule="evenodd" 
                        />
                      </svg>
                      <span className="text-gray-700">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              
              <div className="flex flex-col gap-3 mt-auto">
                <Link 
                  href={`/packages/${pkg.id}`}
                  className="text-center text-primary-600 hover:text-primary-700 font-semibold transition-colors"
                  aria-label={`View details for ${pkg.title}`}
                >
                  View Details →
                </Link>
                <Link 
                  href={`/packages/${pkg.id}/subscribe`}
                  className="btn-primary text-center"
                  aria-label={`Subscribe to ${pkg.title}`}
                >
                  Buy / Request
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

