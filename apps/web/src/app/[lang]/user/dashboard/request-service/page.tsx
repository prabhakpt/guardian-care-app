"use client"

import { useState, useEffect } from 'react'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import { useRouter } from 'next/navigation'

type Service = {
  id: string
  title: string
}

export default function RequestServicePage() {
  const router = useRouter()
  const [services, setServices] = useState<Service[]>([])
  const [selectedService, setSelectedService] = useState<string>('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetch('/api/services').then((r) => r.json()).then((d) => setServices(d.services || []))
  }, [])

  const handleContinue = async () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('authToken') : null
    if (!token) return alert('Please login to request a service')

    if (!selectedService || !startDate || !endDate) return alert('Select service and date range')

    setLoading(true)
    const res = await fetch('/api/service-requests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ serviceId: selectedService, startDate, endDate, notes })
    })

    const data = await res.json()
    setLoading(false)
    if (!res.ok) return alert(data.message || 'Failed to create request')

    // Navigate to payment page with request id
    router.push(`/user/account/request-service/payment?requestId=${data.data.id}`)
  }

  return (
    <main className="min-h-screen">
      <Header />
      <section className="section-padding">
        <div className="container mx-auto max-w-3xl">
          <h1 className="text-3xl font-bold mb-6">Request a Service</h1>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Select Service</label>
            <select value={selectedService} onChange={(e) => setSelectedService(e.target.value)} className="w-full border rounded-md p-2">
              <option value="">-- Choose a service --</option>
              {services.map((s) => (
                <option key={s.id} value={s.id}>{s.title}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">From</label>
              <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full border rounded-md p-2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">To</label>
              <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="w-full border rounded-md p-2" />
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Additional Details</label>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={5} className="w-full border rounded-md p-2" />
          </div>

          <div className="flex items-center justify-between">
            <button onClick={handleContinue} disabled={loading} className="btn-primary py-2 px-4">
              {loading ? 'Creating...' : 'Continue'}
            </button>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  )
}
