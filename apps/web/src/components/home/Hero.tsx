import Link from 'next/link'
import Image from 'next/image'
import Header from '@/components/layout/Header'

export default function Hero() {
  return (
    <>
      <Header />
      <section className="relative bg-gradient-to-br from-primary-50 to-secondary-50 section-padding" aria-label="Hero section">
        <div className="container mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="text-center lg:text-left">
              <h1 className="text-display-sm md:text-display font-bold text-gray-900 mb-6 text-balance">
                Compassionate Care for Your Golden Years
              </h1>
              <p className="text-xl md:text-2xl text-gray-700 mb-8 leading-relaxed text-balance">
                Trusted elderly care services with flexible packages, experienced caregivers, and 24/7 emergency support.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <Link 
                  href="/user/register" 
                  className="btn-primary btn-large text-center"
                  aria-label="Register for Golden Ages services"
                >
                  Get Started
                </Link>
                <Link 
                  href="/services" 
                  className="btn-secondary btn-large text-center"
                  aria-label="View our services"
                >
                  View Services
                </Link>
              </div>
            </div>
            
            <div className="relative">
              <div className="bg-primary-100 rounded-2xl p-8 md:p-12 shadow-2xl">
                <div className="aspect-square bg-gradient-to-br from-primary-400 to-secondary-400 rounded-lg flex items-center justify-center">
                  <Image 
                    src="/golden-ages-high-resolution-logo.png" 
                    alt="Golden Ages Logo"
                    width={250}
                    height={250}
                    className="w-48 h-auto drop-shadow-lg"
                  />
                </div>
                <p className="text-center text-gray-600 mt-4 text-sm italic">
                  Golden Ages - Your trusted care partner
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}


