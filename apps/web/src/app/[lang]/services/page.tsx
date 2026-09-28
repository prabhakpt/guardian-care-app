import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import { ServiceCard, ServiceHero } from '@/components/services'

export const metadata = {
  title: 'Our Services - Golden Ages',
  description: 'Explore our comprehensive elderly care services including daily consultations, helper services, medication reminders, emergency support, physiotherapy, and nutrition planning.',
}

const services = [
  {
    id: 1,
    title: 'Daily Health Consultation',
    shortDescription: 'Regular health check-ups and consultations with qualified professionals',
    longDescription: 'Get access to qualified healthcare professionals for regular health check-ups, consultations, and medical advice. Our experts provide personalized care plans tailored to individual health needs. Available through virtual consultations and in-person visits.',
    category: 'consultation',
    duration: '30 minutes',
    image: '/Online_Consulation.png'
  },
  {
    id: 2,
    title: 'Daily Helper Service',
    shortDescription: 'Trained helpers for meal preparation, housekeeping, and companionship',
    longDescription: 'Our trained and background-verified helpers assist with daily activities including meal preparation, housekeeping, laundry, errands, and companionship. They provide support while respecting privacy and independence.',
    category: 'helper',
    duration: '2 hours',
    image: '/Care_at_home_Services_Providing.png'
  },
  {
    id: 3,
    title: 'Medication Reminders',
    shortDescription: 'Timely reminders and assistance with medication management',
    longDescription: 'Never miss a dose with our automated medication reminder system. We provide timely notifications and assist with organizing medications. Our team helps ensure proper medication adherence and tracks your medication schedule.',
    category: 'medical',
    duration: '15 minutes',
    image: '/one_2_one_support.png'
  },
  {
    id: 4,
    title: 'Emergency Support',
    shortDescription: '24/7 emergency assistance and immediate response',
    longDescription: 'Round-the-clock emergency support for urgent health situations and immediate assistance. Our emergency team is available 24/7 to respond quickly to health emergencies, accidents, or urgent medical needs.',
    category: 'medical',
    duration: 'Immediate',
    image: '/types_of_services.png'
  },
  {
    id: 5,
    title: 'Physiotherapy Sessions',
    shortDescription: 'Professional physiotherapy for mobility and rehabilitation',
    longDescription: 'Expert physiotherapists conduct sessions to improve mobility, strength, and flexibility. Tailored rehabilitation programs aid recovery from injuries or surgeries. Sessions include therapeutic exercises and proper technique guidance.',
    category: 'medical',
    duration: '1 hour',
    image: '/Care_at_home_Services_Providing.png'
  },
  {
    id: 6,
    title: 'Nutrition Planning',
    shortDescription: 'Personalized meal plans and nutritional guidance',
    longDescription: 'Expert nutritionists create personalized meal plans considering health conditions, dietary preferences, and nutritional requirements. Guidance on balanced diet, special diets, and food management for overall wellness.',
    category: 'consultation',
    duration: '45 minutes',
    image: '/Online_Consulation.png'
  }
]

export default function ServicesPage() {
  return (
    <main className="min-h-screen">
      <Header />
      <ServiceHero />
      
      <section className="section-padding bg-gray-50" aria-label="Services catalog">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Comprehensive Care Services
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              We offer a range of professional elderly care services designed to support health, independence, and wellbeing
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
        </div>
      </section>

      <section className="section-padding bg-gradient-to-br from-primary-50 to-secondary-50">
        <div className="container mx-auto">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6 text-center">
              Why Choose Our Services?
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="flex gap-4">
                <div className="flex-shrink-0">
                  <div className="flex items-center justify-center h-10 w-10 rounded-full bg-primary-600">
                    <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">Trained Professionals</h3>
                  <p className="text-gray-600 mt-2">All caregivers are background verified and professionally trained</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-shrink-0">
                  <div className="flex items-center justify-center h-10 w-10 rounded-full bg-primary-600">
                    <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">24/7 Support</h3>
                  <p className="text-gray-600 mt-2">Emergency support available round the clock whenever you need us</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-shrink-0">
                  <div className="flex items-center justify-center h-10 w-10 rounded-full bg-primary-600">
                    <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">Personalized Care</h3>
                  <p className="text-gray-600 mt-2">Services tailored to individual needs and health conditions</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-shrink-0">
                  <div className="flex items-center justify-center h-10 w-10 rounded-full bg-primary-600">
                    <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">Affordable Pricing</h3>
                  <p className="text-gray-600 mt-2">Flexible packages designed to fit different budgets and needs</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  )
}
