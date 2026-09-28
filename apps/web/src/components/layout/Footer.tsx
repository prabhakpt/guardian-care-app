import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300" role="contentinfo">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-white text-xl font-bold mb-4">Golden Ages</h3>
            <p className="text-sm">
              Trusted elderly care services for your loved ones. Compassionate, professional, and reliable.
            </p>
          </div>
          
          <div>
            <h4 className="text-white font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/services" className="hover:text-primary-400 transition-colors">
                  Services
                </Link>
              </li>
              <li>
                <Link href="/packages" className="hover:text-primary-400 transition-colors">
                  Packages
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-primary-400 transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-primary-400 transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-white font-semibold mb-4">Support</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/faq" className="hover:text-primary-400 transition-colors">
                  FAQ
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-primary-400 transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-primary-400 transition-colors">
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-white font-semibold mb-4">Contact Support</h4>
            <div className="space-y-3 text-sm">
              <div>
                <p className="text-gray-400 mb-1">Phone:</p>
                <a 
                  href="tel:+911234567890" 
                  className="text-primary-400 hover:text-primary-300 transition-colors"
                  aria-label="Call support"
                >
                  +91 123 456 7890
                </a>
              </div>
              <div>
                <p className="text-gray-400 mb-1">WhatsApp:</p>
                <a 
                  href="https://wa.me/911234567890" 
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary-400 hover:text-primary-300 transition-colors"
                  aria-label="Chat on WhatsApp"
                >
                  Chat with us
                </a>
              </div>
              <div>
                <p className="text-gray-400 mb-1">Email:</p>
                <a 
                  href="mailto:support@goldenages.com" 
                  className="text-primary-400 hover:text-primary-300 transition-colors"
                  aria-label="Email support"
                >
                  support@goldenages.com
                </a>
              </div>
            </div>
          </div>
        </div>
        
        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-500">
          <p>&copy; {new Date().getFullYear()} Golden Ages. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}

