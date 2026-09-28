import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@golden-ages/db'
import { getTokenFromHeader, verifyToken } from '@/lib/auth'

const prisma = new PrismaClient()

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization')
    const token = getTokenFromHeader(authHeader)
    if (!token) return NextResponse.json({ success: false, message: 'Authorization required' }, { status: 401 })

    try {
      await verifyToken(token)
    } catch (err) {
      return NextResponse.json({ success: false, message: 'Invalid token' }, { status: 401 })
    }

    const body = await request.json()
    // body: { paymentId, providerPaymentId, status }
    const { paymentId, providerPaymentId, status } = body

    if (!paymentId || !status) {
      return NextResponse.json({ success: false, message: 'Missing fields' }, { status: 400 })
    }

    const updated = await prisma.payment.update({
      where: { id: paymentId },
      data: {
        status,
        provider_payment_id: providerPaymentId || null,
        transaction_meta: { confirmedAt: new Date().toISOString() },
      } as any,
    })

    return NextResponse.json({ success: true, data: updated }, { status: 200 })
  } catch (error) {
    console.error('Payment confirm error:', error)
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const paymentId = searchParams.get('paymentId')
    if (!paymentId) {
      return NextResponse.json({ success: false, message: 'paymentId required' }, { status: 400 })
    }

    const p = await prisma.payment.findUnique({ where: { id: paymentId } })
    if (!p) return NextResponse.json({ success: false, message: 'Not found' }, { status: 404 })

    return NextResponse.json({ success: true, data: p }, { status: 200 })
  } catch (error) {
    console.error('Payment confirm GET error:', error)
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 })
  }
}
