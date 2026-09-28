"use client"

import { useSearchParams } from 'next/navigation'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import { useEffect, useState } from 'react'

export default function SuccessPage() {
  const params = useSearchParams()
  const paymentId = params.get('paymentId')
  const requestId = params.get('requestId')
  const [payment, setPayment] = useState<any>(null)
  const [request, setRequest] = useState<any>(null)

  useEffect(() => {
    if (paymentId) {
      fetch(`/api/payments/confirm?paymentId=${paymentId}`).then(r => r.json()).then(d => setPayment(d.data || null))
    }
    if (requestId) {
      fetch(`/api/service-requests?requestId=${requestId}`).then(r => r.json()).then(d => setRequest(d.data || null))
    }
  }, [paymentId, requestId])

  return (
    <main className="min-h-screen">
      <Header />
      <section className="section-padding">
        <div className="container mx-auto max-w-3xl text-center">
          <h1 className="text-3xl font-bold mb-4">Payment Successful</h1>
          <p className="mb-6">Thank you! Your payment was processed successfully.</p>

          {payment && (
            <div className="mb-4 p-4 border rounded-md text-left">
              <h2 className="font-semibold">Transaction Information</h2>
              <p><strong>Transaction ID:</strong> {payment.provider_payment_id || payment.id}</p>
              <p><strong>Amount:</strong> ₹{(payment.amount_cents/100).toFixed(2)}</p>
              <p><strong>Status:</strong> {payment.status}</p>
              <p><strong>Method:</strong> {payment.payment_method || payment.payment_provider}</p>
            </div>
          )}

          <div className="mt-6 p-4 border rounded-md">
            <h2 className="font-semibold">Next Steps</h2>
            <p className="mt-2">A service person will reach out to you within <strong>24 hours</strong> to confirm details and start providing the service. Thank you for choosing Golden Ages.</p>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  )
}
