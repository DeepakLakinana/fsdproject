import { NextResponse } from 'next/server'
import { connectDB } from '@/lib/mongodb'
import { ensureSeeded } from '@/lib/seed'
import { SESSION_COOKIE, signSessionToken, verifyPassword } from '@/lib/auth'
import { UserModel } from '@/models/User'

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string; password?: string }
    const email = body.email?.trim().toLowerCase() || ''
    const password = body.password || ''

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 })
    }

    await connectDB()
    await ensureSeeded()
    const user = await UserModel.findOne({ email }).lean()
    if (!user) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 })
    }

    const valid = await verifyPassword(password, user.passwordHash)
    if (!valid) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 })
    }

    const sessionUser = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
    }
    const token = await signSessionToken(sessionUser)

    const response = NextResponse.json({ user: sessionUser })
    response.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    })
    return response
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Sign in failed'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
