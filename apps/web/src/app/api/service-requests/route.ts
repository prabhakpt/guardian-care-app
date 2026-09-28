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

    // Expected body: { serviceId, startDate, endDate, notes }
    const { serviceId, startDate, endDate, notes } = body

    if (!payload.userId || !serviceId || !startDate || !endDate) {
      return NextResponse.json({ success: false, message: 'Missing required fields' }, { status: 400 })
    }

    const serviceRequest = await prisma.serviceRequest.create({
      data: {
        user_id: payload.userId,
        service_id: serviceId,
        date_requested: new Date(),
        start_date: new Date(startDate),
        end_date: new Date(endDate),
        notes: notes || null,
        status: 'requested'
      } as any,
    })

    // Create notifications for all active providers
    try {
      const user = await prisma.user.findUnique({ where: { id: payload.userId } })
      const service = await prisma.service.findUnique({ where: { id: serviceId } })

      const activeProviders = await prisma.serviceProvider.findMany({
        where: { is_active: true }
      })

      if (activeProviders.length > 0 && user && service) {
        await Promise.all(
          activeProviders.map(provider =>
            prisma.providerNotification.create({
              data: {
                provider_id: provider.id,
                service_request_id: serviceRequest.id,
                user_name: user.name || 'Unknown User',
                user_location: user.address || 'Location not provided',
                service_type: service.title,
                status: 'pending'
              }
            })
          )
        )
        console.log(`Created notifications for ${activeProviders.length} providers`)
      }
    } catch (notifError) {
      console.error('Error creating provider notifications:', notifError)
      // Don't fail the request if notifications fail
    }

    return NextResponse.json({ success: true, data: serviceRequest }, { status: 201 })
  } catch (error) {
    console.error('Service request error:', error)
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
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

    const { searchParams } = new URL(request.url)
    const requestId = searchParams.get('requestId')

    if (requestId) {
      const sr = await prisma.serviceRequest.findUnique({
        where: { id: requestId },
        include: { service: true }
      })
      if (!sr) return NextResponse.json({ success: false, message: 'Not found' }, { status: 404 })
      // Ensure user owns this request
      if (sr.user_id !== payload.userId) {
        return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 })
      }
      return NextResponse.json({ success: true, data: sr }, { status: 200 })
    } else {
      // Fetch all requests for user
      const requests = await prisma.serviceRequest.findMany({
        where: { user_id: payload.userId },
        include: {
          service: true,
          assigned_helper: true,
          provider: true
        },
        orderBy: { created_at: 'desc' }
      })
      return NextResponse.json({ success: true, data: requests }, { status: 200 })
    }
  } catch (error) {
    console.error('Service request GET error:', error)
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 })
  }
}
