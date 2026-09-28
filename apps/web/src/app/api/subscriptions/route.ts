import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@golden-ages/db'
import { getTokenFromHeader, verifyToken } from '@/lib/auth'

const prisma = new PrismaClient()

export async function POST(request: NextRequest) {
  try {
    // Require Authorization header with Bearer token
    const authHeader = request.headers.get('authorization')
    const token = getTokenFromHeader(authHeader)
    if (!token) {
      return NextResponse.json({ success: false, message: 'Authorization required' }, { status: 401 })
    }

    let payload: any
    try {
      payload = await verifyToken(token)
    } catch (err) {
      return NextResponse.json({ success: false, message: 'Invalid token' }, { status: 401 })
    }

    const body = await request.json()
    const { packageId, startDate, endDate } = body
    if (!packageId || !startDate || !endDate) {
      return NextResponse.json({ success: false, message: 'Missing fields' }, { status: 400 })
    }

    const subscription = await prisma.subscription.create({
      data: {
        user_id: payload.userId,
        package_id: packageId,
        start_date: new Date(startDate),
        end_date: new Date(endDate),
        status: 'active'
      } as any,
    })

    return NextResponse.json({ success: true, data: subscription }, { status: 201 })
  } catch (error) {
    console.error('Create subscription error:', error)
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 })
  }
}
