import Link from 'next/link'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'

interface Package {
  id: string
  title: string
  description: string
  price_cents: number
  currency: string
  duration_days: number
  includes: { descriptions?: string[] }
}

const mockPackages: Package[] = [
  {
    id: '1',
    title: 'Monthly Care Package',
    description: 'Complete care package for one month',
    price_cents: 500000,
    currency: 'INR',
    duration_days: 30,
    includes: { descriptions: ['Daily health consultation','Daily helper service (2 hours)','Medication reminders','Emergency support'] }
  },
  {
    id: '2',
    title: 'Quarterly Care Package',
    description: 'Three months of comprehensive care',
    price_cents: 1350000,
    currency: 'INR',
    duration_days: 90,
    includes: { descriptions: ['All monthly features','Weekly physiotherapy sessions','Nutrition planning','Priority emergency support'] }
  },
  {
    id: '3',
    title: 'Annual Care Package',
    description: 'Year-long premium care package',
    price_cents: 4800000,
    currency: 'INR',
    duration_days: 365,
    includes: { descriptions: ['All quarterly features','Priority service booking','Dedicated care coordinator','Family health reports','Home health equipment support'] }
  }
]

function formatPrice(cents: number, currency: string) {
  const amount = cents / 100
  if (currency === 'INR') return `₹${amount.toLocaleString('en-IN')}`
  return `${currency} ${amount.toLocaleString()}`
}

export default function PackagesPage(){
  return (
    <main className="min-h-screen">
      <Header />
      <section className="section-padding bg-white">
        <div className="container mx-auto max-w-4xl">
          <h1 className="text-3xl font-bold mb-6">Choose a Package</h1>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {mockPackages.map(pkg => (
              <div key={pkg.id} className="card p-6 flex flex-col">
                <h2 className="text-xl font-bold mb-2">{pkg.title}</h2>
                <p className="text-gray-600 mb-4">{pkg.description}</p>
                <div className="text-2xl font-bold text-primary-600 mb-4">{formatPrice(pkg.price_cents, pkg.currency)} <span className="text-sm font-normal text-gray-600">/{pkg.duration_days === 30 ? 'month' : pkg.duration_days === 90 ? 'quarter' : 'year'}</span></div>
                <ul className="mb-6 text-sm text-gray-700 space-y-1">
                  {pkg.includes.descriptions?.map((d, i) => <li key={i}>• {d}</li>)}
                </ul>
                <div className="mt-auto">
                  <Link href={`/packages/${pkg.id}/subscribe`} className="btn-primary w-full text-center py-2.5 rounded-lg font-medium">Buy / Request</Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <Footer />
    </main>
  )
}
