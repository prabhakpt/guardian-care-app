import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@golden-ages/db'
import { getTokenFromHeader, verifyToken } from '@/lib/auth'

const prisma = new PrismaClient()

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization')
    const token = getTokenFromHeader(authHeader)
    if (!token) return NextResponse.json({ success: false, message: 'Authorization required' }, { status: 401 })

    let payload: any
    try {
      payload = await verifyToken(token)
    } catch (err) {
      return NextResponse.json({ success: false, message: 'Invalid token' }, { status: 401 })
    }

    const body = await request.json()
    // body: { amountCents, currency, paymentProvider, paymentMethod, serviceRequestId }
    const { amountCents, currency, paymentProvider, paymentMethod, serviceRequestId } = body

    if (!payload.userId || !amountCents || !paymentProvider) {
      return NextResponse.json({ success: false, message: 'Missing payment fields' }, { status: 400 })
    }

    const payment = await prisma.payment.create({
      data: {
        user_id: payload.userId,
        amount_cents: amountCents,
        currency: currency || 'INR',
        payment_provider: paymentProvider,
        payment_method: paymentMethod || null,
        status: 'initiated',
        service_request_id: serviceRequestId || null,
      }
    })

    // In a real integration, we'd return client secrets or redirect info. Here we return a fake client token.
    return NextResponse.json({ success: true, data: { paymentId: payment.id, clientToken: `fake-client-token-${payment.id}` } }, { status: 201 })
  } catch (error) {
    console.error('Payment process error:', error)
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 })
  }
}
