"use client"

import { useState, useEffect } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'

export default function PaymentPage() {
  const params = useSearchParams()
  const router = useRouter()
  const requestId = params.get('requestId')
  const [amount, setAmount] = useState(50000) // default ₹500.00 -> 50000 paise
  const [method, setMethod] = useState('credit_card')
  const [loading, setLoading] = useState(false)

  const handlePay = async () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('authToken') : null
    if (!token) return alert('Please login')

    setLoading(true)
    const res = await fetch('/api/payments/process', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ amountCents: amount, paymentProvider: 'local', paymentMethod: method, serviceRequestId: requestId })
    })
    const data = await res.json()
    if (!res.ok) {
      setLoading(false)
      return alert(data.message || 'Payment failed')
    }

    // Simulate payment success by calling confirm endpoint
    const confirm = await fetch('/api/payments/confirm', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ paymentId: data.data.paymentId, providerPaymentId: `tx_${data.data.paymentId}`, status: 'succeeded' })
    })

    const confirmData = await confirm.json()
    setLoading(false)
    if (!confirm.ok) return alert(confirmData.message || 'Payment confirmation failed')

    router.push(`/user/account/request-service/success?paymentId=${confirmData.data.id}&requestId=${requestId}`)
  }

  return (
    <main className="min-h-screen">
      <Header />
      <section className="section-padding">
        <div className="container mx-auto max-w-2xl">
          <h1 className="text-2xl font-bold mb-4">Payment</h1>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Amount</label>
            <div className="text-3xl font-bold">₹{(amount / 100).toFixed(2)}</div>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Payment Method</label>
            <div className="space-y-2">
              <label className="flex items-center gap-3">
                <input type="radio" name="method" value="credit_card" checked={method === 'credit_card'} onChange={() => setMethod('credit_card')} />
                Credit / Debit Card
              </label>
              <label className="flex items-center gap-3">
                <input type="radio" name="method" value="upi" checked={method === 'upi'} onChange={() => setMethod('upi')} />
                UPI
              </label>
              <label className="flex items-center gap-3">
                <input type="radio" name="method" value="paypal" checked={method === 'paypal'} onChange={() => setMethod('paypal')} />
                PayPal
              </label>
            </div>
          </div>

          <div className="flex gap-3">
            <button onClick={handlePay} className="btn-primary" disabled={loading}>{loading ? 'Processing...' : 'Pay Now'}</button>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  )
}
