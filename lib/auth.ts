import bcrypt from 'bcryptjs'
import { SignJWT, jwtVerify } from 'jose'
import { cookies } from 'next/headers'

export const SESSION_COOKIE = 'sahara_session'
export const VISITOR_COOKIE = 'sahara_visitor'

export type SessionUser = {
  id: string
  name: string
  email: string
  role: 'member' | 'moderator' | 'admin'
}

function getSecretKey(): Uint8Array {
  const secret = process.env.AUTH_SECRET || 'sahara-dev-fallback-secret-change-me'
  return new TextEncoder().encode(secret)
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10)
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash)
}

export async function signSessionToken(user: SessionUser): Promise<string> {
  return new SignJWT({
    sub: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(getSecretKey())
}

export async function verifySessionToken(token: string): Promise<SessionUser | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey())
    if (!payload.sub || typeof payload.name !== 'string' || typeof payload.email !== 'string') {
      return null
    }
    const role =
      payload.role === 'admin' || payload.role === 'moderator' ? payload.role : 'member'
    return {
      id: payload.sub,
      name: payload.name,
      email: payload.email,
      role,
    }
  } catch {
    return null
  }
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE)?.value
  if (!token) return null
  return verifySessionToken(token)
}

export async function getActorKey(): Promise<{ actorKey: string; user: SessionUser | null; newVisitorId?: string }> {
  const user = await getCurrentUser()
  if (user) {
    return { actorKey: `user:${user.id}`, user }
  }
  const cookieStore = await cookies()
  const existingVisitor = cookieStore.get(VISITOR_COOKIE)?.value
  if (existingVisitor) {
    return { actorKey: `guest:${existingVisitor}`, user: null }
  }
  const newVisitorId = crypto.randomUUID()
  return { actorKey: `guest:${newVisitorId}`, user: null, newVisitorId }
}
