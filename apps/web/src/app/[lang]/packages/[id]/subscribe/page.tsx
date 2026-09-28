"use client"

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'

const mockPackages = {
  '1': { id: '1', title: 'Monthly Care Package', price_cents: 500000, duration_days: 30 },
  '2': { id: '2', title: 'Quarterly Care Package', price_cents: 1350000, duration_days: 90 },
  '3': { id: '3', title: 'Annual Care Package', price_cents: 4800000, duration_days: 365 }
}

export default function SubscribePage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const pkg = mockPackages[params.id]

  useEffect(() => {
    if (!pkg) {
      // invalid package id
    }
  }, [pkg])

  const handleSubscribe = async () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('authToken') : null
    if (!token) return alert('Please login')
    setLoading(true)

    const start = new Date()
    const end = new Date()
    end.setDate(start.getDate() + pkg.duration_days)

    const res = await fetch('/api/subscriptions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ packageId: pkg.id, startDate: start.toISOString(), endDate: end.toISOString() })
    })
    const data = await res.json()
    setLoading(false)
    if (!res.ok) return alert(data.message || 'Subscription failed')

    router.push('/user/dashboard')
  }

  if (!pkg) return (
    <main><Header /><div className="container mx-auto p-8">Package not found</div><Footer /></main>
  )

  return (
    <main className="min-h-screen">
      <Header />
      <section className="section-padding">
        <div className="container mx-auto max-w-2xl">
          <h1 className="text-2xl font-bold mb-4">Subscribe: {pkg.title}</h1>
          <p className="mb-4">Amount: ₹{(pkg.price_cents / 100).toFixed(2)}</p>
          <p className="mb-6">Duration: {pkg.duration_days} days</p>
          <button onClick={handleSubscribe} className="btn-primary" disabled={loading}>{loading ? 'Subscribing...' : 'Subscribe'}</button>
        </div>
      </section>
      <Footer />
    </main>
  )
}
