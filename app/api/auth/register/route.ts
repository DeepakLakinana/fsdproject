import { NextResponse } from 'next/server'
import { connectDB } from '@/lib/mongodb'
import { hashPassword, SESSION_COOKIE, signSessionToken } from '@/lib/auth'
import { UserModel } from '@/models/User'

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: string
      email?: string
      password?: string
    }
    const name = body.name?.trim() || ''
    const email = body.email?.trim().toLowerCase() || ''
    const password = body.password || ''

    if (!name || !email || !password) {
      return NextResponse.json({ error: 'Name, email, and password are required.' }, { status: 400 })
    }
    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Password must be at least 6 characters.' },
        { status: 400 },
      )
    }

    await connectDB()

    const existing = await UserModel.findOne({ email }).lean()
    if (existing) {
      return NextResponse.json(
        { error: 'An account with this email already exists.' },
        { status: 409 },
      )
    }

    const passwordHash = await hashPassword(password)
    const created = await UserModel.create({
      name,
      email,
      passwordHash,
      role: 'member',
    })

    const sessionUser = {
      id: created._id.toString(),
      name: created.name,
      email: created.email,
      role: created.role,
    }
    const token = await signSessionToken(sessionUser)

    const response = NextResponse.json({ user: sessionUser }, { status: 201 })
    response.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    })
    return response
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Registration failed'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
