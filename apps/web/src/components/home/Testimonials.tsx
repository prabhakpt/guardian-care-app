interface Testimonial {
  name: string
  role: string
  quote: string
  image?: string
}

const testimonials: Testimonial[] = [
  {
    name: 'Rajesh Kumar',
    role: 'Son of Mrs. Shanti Devi',
    quote: 'Golden Ages has been a blessing for our family. The caregivers are compassionate, professional, and always available when needed. Highly recommended!',
  },
  {
    name: 'Priya Sharma',
    role: 'Daughter of Mr. Ramesh Sharma',
    quote: 'The medication reminders and daily consultations give us peace of mind. We know our father is in good hands.',
  },
  {
    name: 'Amit Patel',
    role: 'Family member',
    quote: 'Flexible packages and excellent emergency support. The team truly cares about their patients. Thank you, Golden Ages!',
  }
]

export default function Testimonials() {
  return (
    <section className="section-padding bg-gradient-to-br from-primary-50 to-secondary-50" aria-label="Testimonials">
      <div className="container mx-auto">
        <h2 className="text-3xl md:text-4xl font-bold text-center text-gray-900 mb-12">
          What Our Families Say
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <div 
              key={index} 
              className="card"
              role="article"
            >
              <div className="flex items-center mb-4">
                <div className="w-16 h-16 rounded-full bg-primary-200 flex items-center justify-center text-primary-700 text-xl font-bold mr-4">
                  {testimonial.name.charAt(0)}
                </div>
                <div>
                  <p className="font-bold text-gray-900">{testimonial.name}</p>
                  <p className="text-sm text-gray-600">{testimonial.role}</p>
                </div>
              </div>
              <blockquote className="text-gray-700 leading-relaxed italic">
                &ldquo;{testimonial.quote}&rdquo;
              </blockquote>
              <div className="mt-4 flex text-primary-600" aria-label="5 star rating">
                {[...Array(5)].map((_, i) => (
                  <svg 
                    key={i}
                    className="w-5 h-5" 
                    fill="currentColor" 
                    viewBox="0 0 20 20"
                    aria-hidden="true"
                  >
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

