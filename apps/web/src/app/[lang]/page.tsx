import Hero from '@/components/home/Hero'
import ValuePropositions from '@/components/home/ValuePropositions'
import FeatureCards from '@/components/home/FeatureCards'
import PackagesCarousel from '@/components/home/PackagesCarousel'
import Testimonials from '@/components/home/Testimonials'
import Footer from '@/components/layout/Footer'

export default function HomePage() {
  return (
    <main className="min-h-screen">
      <Hero />
      <ValuePropositions />
      <FeatureCards />
      <PackagesCarousel />
      <Testimonials />
      <Footer />
    </main>
  )
}

