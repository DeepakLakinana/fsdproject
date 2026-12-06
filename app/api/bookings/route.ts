import { NextResponse } from 'next/server'
import { getActorKey, VISITOR_COOKIE } from '@/lib/auth'
import { connectDB } from '@/lib/mongodb'
import { ensureSeeded } from '@/lib/seed'
import { BookingModel, type SessionFormat, type SupportProviderType } from '@/models/Booking'
import { ProviderModel } from '@/models/Provider'

export async function GET() {
  try {
    await connectDB()
    await ensureSeeded()
    const { actorKey, user, newVisitorId } = await getActorKey()

    const query = user ? { $or: [{ actorKey }, { userId: user.id }] } : { actorKey }
    const [docs, providerDocs] = await Promise.all([
      BookingModel.find(query).sort({ createdAt: -1 }).limit(10).lean(),
      ProviderModel.find({ active: true }).lean(),
    ])

    const bookings = docs.map((b) => ({
      id: b.bookingId,
      supportType: b.supportType,
      specialistName: b.specialistName,
      format: b.format,
      date: b.date,
      timeSlot: b.timeSlot,
      clientName: b.clientName,
      contactEmail: b.contactEmail,
      note: b.note || '',
      status: b.status,
      createdAt: b.createdAt,
    }))

    const providers = {
      therapist: providerDocs
        .filter((p) => p.supportType === 'therapist')
        .map((p) => ({ name: p.name, role: p.role })),
      astrae_member: providerDocs
        .filter((p) => p.supportType === 'astrae_member')
        .map((p) => ({ name: p.name, role: p.role })),
    }

    const response = NextResponse.json({ bookings, providers, user })
    if (newVisitorId) {
      response.cookies.set(VISITOR_COOKIE, newVisitorId, {
        httpOnly: true,
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 365,
        path: '/',
      })
    }
    return response
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to fetch appointments'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      supportType?: SupportProviderType
      specialistName?: string
      format?: SessionFormat
      date?: string
      timeSlot?: string
      clientName?: string
      contactEmail?: string
      note?: string
    }

    const supportType = body.supportType
    const specialistName = body.specialistName?.trim() || ''
    const format = body.format
    const date = body.date?.trim() || ''
    const timeSlot = body.timeSlot?.trim() || ''
    const clientName = body.clientName?.trim() || ''
    const contactEmail = body.contactEmail?.trim().toLowerCase() || ''
    const note = body.note?.trim() || ''

    if (
      (supportType !== 'therapist' && supportType !== 'astrae_member') ||
      !specialistName ||
      (format !== 'video' && format !== 'audio' && format !== 'chat') ||
      !date ||
      !timeSlot ||
      !clientName ||
      !contactEmail
    ) {
      return NextResponse.json({ error: 'Please complete all required booking fields.' }, { status: 400 })
    }

    await connectDB()
    await ensureSeeded()

    const validProvider = await ProviderModel.findOne({
      supportType,
      name: specialistName,
      active: true,
    }).lean()

    if (!validProvider) {
      return NextResponse.json(
        { error: 'Please select an available therapist or ASTRAE team member.' },
        { status: 400 },
      )
    }

    const { actorKey, user, newVisitorId } = await getActorKey()
    const bookingId = `apt-${crypto.randomUUID().slice(0, 8)}`
    const createdAt = Date.now()

    await BookingModel.create({
      bookingId,
      actorKey,
      userId: user ? user.id : null,
      supportType,
      specialistName,
      format,
      date,
      timeSlot,
      clientName,
      contactEmail,
      note,
      status: 'pending',
      createdAt,
    })

    const response = NextResponse.json(
      {
        booking: {
          id: bookingId,
          supportType,
          specialistName,
          format,
          date,
          timeSlot,
          clientName,
          contactEmail,
          note,
          status: 'pending',
          createdAt,
        },
      },
      { status: 201 },
    )

    if (newVisitorId) {
      response.cookies.set(VISITOR_COOKIE, newVisitorId, {
        httpOnly: true,
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 365,
        path: '/',
      })
    }

    return response
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create appointment'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  try {
    const body = (await request.json()) as { id?: string; status?: 'cancelled' }
    const bookingId = body.id?.trim() || ''

    if (!bookingId || body.status !== 'cancelled') {
      return NextResponse.json({ error: 'Valid booking id and status required.' }, { status: 400 })
    }

    await connectDB()
    const { actorKey, user } = await getActorKey()
    const ownerFilter = user ? { $or: [{ actorKey }, { userId: user.id }] } : { actorKey }

    const updated = await BookingModel.findOneAndUpdate(
      { bookingId, ...ownerFilter },
      { status: 'cancelled' },
      { new: true },
    ).lean()

    if (!updated) {
      return NextResponse.json({ error: 'Appointment not found.' }, { status: 404 })
    }

    return NextResponse.json({ ok: true, id: bookingId, status: 'cancelled' })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update appointment'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
