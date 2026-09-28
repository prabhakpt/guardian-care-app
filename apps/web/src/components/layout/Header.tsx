'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useAuth } from '@/contexts/AuthContext'
import { usePathname } from 'next/navigation'

export default function Header() {
  const { user, logout } = useAuth()
  const pathname = usePathname()

  // Extract locale from pathname (assumes /locale/... structure)
  // Default to 'en' if not found (though middleware should ensure it)
  const locale = pathname?.split('/')[1] || 'en'

  // Helper to create locale-prefixed paths
  const getPath = (path: string) => {
    // If path is root '/', return just the locale
    if (path === '/') return `/${locale}`
    // Otherwise append path to locale
    return `/${locale}${path}`
  }

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50" role="banner">
      <nav className="container mx-auto px-4 sm:px-6 lg:px-8" aria-label="Main navigation">
        <div className="flex items-center justify-between h-20">
          <Link
            href={getPath('/')}
            className="hover:opacity-80 transition-opacity"
            aria-label="Golden Ages Home"
          >
            <Image
              src="/golden-ages-high-resolution-logo.png"
              alt="Golden Ages Logo"
              width={50}
              height={50}
              className="h-12 w-auto"
            />
          </Link>

          <div className="hidden md:flex items-center space-x-8">
            <Link href={getPath('/services')} className="text-gray-700 hover:text-primary-600 font-medium transition-colors">
              Services
            </Link>
            <Link href={getPath('/packages')} className="text-gray-700 hover:text-primary-600 font-medium transition-colors">
              Packages
            </Link>
            <Link href={getPath('/about')} className="text-gray-700 hover:text-primary-600 font-medium transition-colors">
              About
            </Link>
            <Link href={getPath('/contact')} className="text-gray-700 hover:text-primary-600 font-medium transition-colors">
              Contact
            </Link>
          </div>

          <div className="flex items-center space-x-4">
            {user ? (
              <div className="flex items-center gap-4">
                <span className="text-sm font-medium text-gray-700 hidden sm:block">
                  {user.name}
                </span>
                <Link
                  href={getPath(user.role === 'admin' ? '/admin/dashboard' : '/user/dashboard')}
                  className="text-gray-700 hover:text-primary-600 font-medium transition-colors"
                >
                  Dashboard
                </Link>
                <button
                  onClick={logout}
                  className="text-gray-700 hover:text-red-600 font-medium transition-colors"
                >
                  Logout
                </button>
              </div>
            ) : (
              <>
                <Link
                  href={getPath('/login')}
                  className="text-gray-700 hover:text-primary-600 font-medium transition-colors"
                >
                  Login
                </Link>
                <Link
                  href={getPath('/user/register')}
                  className="btn-primary text-base py-2.5 px-6"
                  aria-label="Register for Golden Ages"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>
    </header>
  )
}

