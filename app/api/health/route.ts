import { NextResponse } from 'next/server'
import { connectDB } from '@/lib/mongodb'

export async function GET() {
  try {
    const conn = await connectDB()
    return NextResponse.json({
      ok: true,
      db: conn.connection.name,
      readyState: conn.connection.readyState,
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Database connection failed'
    return NextResponse.json({ ok: false, error: message }, { status: 500 })
  }
}
