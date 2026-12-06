import bcrypt from 'bcryptjs'
import { SignJWT, jwtVerify } from 'jose'
import { cookies } from 'next/headers'
import { connectDB } from '@/lib/mongodb'
import { UserModel, type UserRole } from '@/models/User'

export const SESSION_COOKIE = 'astrae_session'
export const VISITOR_COOKIE = 'astrae_visitor'

export type SessionUser = {
  id: string
  name: string
  email: string
  role: UserRole
}

const VALID_ROLES: UserRole[] = ['member', 'support_member', 'therapist', 'moderator', 'admin']

function normalizeRole(role: unknown): UserRole {
  return typeof role === 'string' && VALID_ROLES.includes(role as UserRole)
    ? (role as UserRole)
    : 'member'
}

function getSecretKey(): Uint8Array {
  const secret = process.env.AUTH_SECRET || 'astrae-dev-fallback-secret-change-me'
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
    return {
      id: payload.sub,
      name: payload.name,
      email: payload.email,
      role: normalizeRole(payload.role),
    }
  } catch {
    return null
  }
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE)?.value
  if (!token) return null
  const decoded = await verifySessionToken(token)
  if (!decoded) return null

  try {
    await connectDB()
    const dbUser = await UserModel.findById(decoded.id).select('name email role').lean()
    if (!dbUser) return decoded
    return {
      id: decoded.id,
      name: dbUser.name,
      email: dbUser.email,
      role: normalizeRole(dbUser.role),
    }
  } catch {
    return decoded
  }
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
