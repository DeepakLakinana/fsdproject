'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { Calendar, Check, CheckCircle2, Flag, Trash2, XCircle } from 'lucide-react'

type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled'

type StaffBooking = {
  id: string
  supportType: 'therapist' | 'astrae_member'
  specialistName: string
  format: 'video' | 'audio' | 'chat'
  date: string
  timeSlot: string
  clientName: string
  contactEmail: string
  note: string
  status: BookingStatus
  createdAt: number
}

type ReportedItem = {
  targetKind: 'post' | 'comment'
  targetId: string
  reportCount: number
  reasons: string[]
  latestReportedAt: number
  authorName: string
  title?: string
  body: string
  postId?: string
}

function formatIsoDate(ts: number): string {
  return new Date(ts).toISOString().slice(0, 10)
}

export function StaffPortal({
  userName,
  userRole,
}: {
  userName: string
  userRole: string
}) {
  const [tab, setTab] = useState<'appointments' | 'reports'>('appointments')
  const [scope, setScope] = useState<'mine' | 'all'>('all')
  const [bookings, setBookings] = useState<StaffBooking[]>([])
  const [reportedItems, setReportedItems] = useState<ReportedItem[]>([])
  const [canModerate, setCanModerate] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [busyKey, setBusyKey] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/staff', { cache: 'no-store' })
      .then(async (res) => {
        const data = (await res.json()) as {
          bookings?: StaffBooking[]
          reportedItems?: ReportedItem[]
          canModerate?: boolean
          error?: string
        }
        if (!res.ok) {
          setError(data.error || 'Could not load portal.')
          return
        }
        setBookings(data.bookings || [])
        setReportedItems(data.reportedItems || [])
        setCanModerate(Boolean(data.canModerate))
      })
      .catch(() => setError('Failed to connect to server.'))
      .finally(() => setLoading(false))
  }, [])

  const visibleBookings = useMemo(() => {
    if (scope === 'mine') {
      return bookings.filter((b) => b.specialistName.toLowerCase() === userName.toLowerCase())
    }
    return bookings
  }, [bookings, scope, userName])

  async function handleStatus(bookingId: string, status: BookingStatus) {
    setBusyKey(bookingId)
    const res = await fetch('/api/staff', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'update_booking', bookingId, status }),
    })
    if (res.ok) {
      setBookings((prev) => prev.map((b) => (b.id === bookingId ? { ...b, status } : b)))
    }
    setBusyKey(null)
  }

  async function handleRemoveContent(item: ReportedItem) {
    const key = `${item.targetKind}:${item.targetId}`
    setBusyKey(key)
    const res = await fetch('/api/staff', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetKind: item.targetKind, targetId: item.targetId }),
    })
    if (res.ok) {
      setReportedItems((prev) =>
        prev.filter((r) => !(r.targetKind === item.targetKind && r.targetId === item.targetId)),
      )
    }
    setBusyKey(null)
  }

  async function handleDismissReport(item: ReportedItem) {
    const key = `${item.targetKind}:${item.targetId}`
    setBusyKey(key)
    const res = await fetch('/api/staff', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'dismiss_report',
        targetKind: item.targetKind,
        targetId: item.targetId,
      }),
    })
    if (res.ok) {
      setReportedItems((prev) =>
        prev.filter((r) => !(r.targetKind === item.targetKind && r.targetId === item.targetId)),
      )
    }
    setBusyKey(null)
  }

  const pendingCount = bookings.filter((b) => b.status === 'pending').length
  const acceptedCount = bookings.filter((b) => b.status === 'confirmed').length

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-plum/15 bg-rose/35 p-5">
          <p className="text-xs uppercase tracking-[0.16em] text-plum/70">Pending Requests</p>
          <p className="mt-2 font-serif text-4xl text-plum">{pendingCount}</p>
        </div>
        <div className="rounded-2xl border border-plum/15 bg-white p-5">
          <p className="text-xs uppercase tracking-[0.16em] text-plum/55">Accepted Sessions</p>
          <p className="mt-2 font-serif text-4xl text-plum">{acceptedCount}</p>
        </div>
        <div className="rounded-2xl border border-plum/15 bg-white p-5">
          <p className="text-xs uppercase tracking-[0.16em] text-plum/55">
            {canModerate ? 'Reported Items' : 'Total Requests'}
          </p>
          <p className="mt-2 font-serif text-4xl text-plum">
            {canModerate ? reportedItems.length : bookings.length}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab('appointments')}
            className={`inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-medium transition-colors ${
              tab === 'appointments'
                ? 'bg-plum text-ivory'
                : 'border border-plum/20 bg-white text-plum hover:bg-lavender'
            }`}
          >
            <Calendar className="size-4" />
            Appointments ({visibleBookings.length})
          </button>
          {canModerate && (
            <button
              type="button"
              onClick={() => setTab('reports')}
              className={`inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-medium transition-colors ${
                tab === 'reports'
                  ? 'bg-plum text-ivory'
                  : 'border border-plum/20 bg-white text-plum hover:bg-lavender'
              }`}
            >
              <Flag className="size-4" />
              Community Reports ({reportedItems.length})
            </button>
          )}
        </div>

        {tab === 'appointments' && (
          <div className="flex rounded-full border border-plum/15 bg-white p-1 text-xs">
            <button
              type="button"
              onClick={() => setScope('all')}
              className={`rounded-full px-3.5 py-1.5 font-medium transition-colors ${
                scope === 'all' ? 'bg-plum text-ivory' : 'text-plum/70 hover:text-plum'
              }`}
            >
              {userRole === 'therapist' ? 'All Therapists' : 'All Support Team'}
            </button>
            <button
              type="button"
              onClick={() => setScope('mine')}
              className={`rounded-full px-3.5 py-1.5 font-medium transition-colors ${
                scope === 'mine' ? 'bg-plum text-ivory' : 'text-plum/70 hover:text-plum'
              }`}
            >
              My Appointments
            </button>
          </div>
        )}
      </div>

      {error && (
        <div role="alert" className="rounded-2xl border border-rose bg-rose/25 p-4 text-sm text-plum">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-3xl border border-plum/10 bg-white p-10 text-center text-sm text-plum/60">
          Loading schedule…
        </div>
      ) : tab === 'appointments' ? (
        visibleBookings.length === 0 ? (
          <div className="rounded-3xl border border-plum/10 bg-white p-10 text-center text-sm text-plum/65">
            No appointments in this view yet.
          </div>
        ) : (
          <div className="space-y-4">
            {visibleBookings.map((b) => (
              <article
                key={b.id}
                className="flex flex-col justify-between gap-4 rounded-3xl border border-plum/15 bg-white p-5 sm:flex-row sm:items-center md:p-6"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-3 py-0.5 text-xs font-medium capitalize ${
                        b.status === 'confirmed' || b.status === 'completed'
                          ? 'bg-lavender text-plum'
                          : b.status === 'pending'
                            ? 'bg-rose/60 text-plum'
                            : 'bg-plum/10 text-plum/55 line-through'
                      }`}
                    >
                      {b.status === 'pending' ? 'pending acceptance' : b.status === 'confirmed' ? 'accepted' : b.status}
                    </span>
                    <span className="text-xs text-plum/60">
                      {b.date} · {b.timeSlot} · {b.format}
                    </span>
                  </div>
                  <h3 className="font-serif text-2xl text-plum">
                    {b.clientName}{' '}
                    <span className="font-sans text-sm font-normal text-plum/65">({b.contactEmail})</span>
                  </h3>
                  <p className="text-sm text-plum/80">
                    Requested with <strong>{b.specialistName}</strong>
                  </p>
                  {b.note && (
                    <p className="rounded-xl bg-ivory px-3 py-2 text-xs text-plum/75">Note: {b.note}</p>
                  )}
                </div>

                <div className="flex shrink-0 flex-wrap gap-2">
                  {b.status === 'pending' && (
                    <button
                      type="button"
                      disabled={busyKey === b.id}
                      onClick={() => handleStatus(b.id, 'confirmed')}
                      className="inline-flex h-10 items-center gap-1.5 rounded-full bg-plum px-4 text-xs font-medium text-ivory hover:bg-plum-deep disabled:opacity-50"
                    >
                      <Check className="size-3.5" />
                      Accept
                    </button>
                  )}
                  {b.status === 'confirmed' && (
                    <button
                      type="button"
                      disabled={busyKey === b.id}
                      onClick={() => handleStatus(b.id, 'completed')}
                      className="inline-flex h-10 items-center gap-1.5 rounded-full bg-lavender px-4 text-xs font-medium text-plum hover:bg-plum hover:text-ivory disabled:opacity-50"
                    >
                      <CheckCircle2 className="size-3.5" />
                      Mark Completed
                    </button>
                  )}
                  {(b.status === 'pending' || b.status === 'confirmed') && (
                    <button
                      type="button"
                      disabled={busyKey === b.id}
                      onClick={() => handleStatus(b.id, 'cancelled')}
                      className="inline-flex h-10 items-center gap-1.5 rounded-full border border-plum/25 px-4 text-xs font-medium text-plum hover:bg-rose/30 disabled:opacity-50"
                    >
                      <XCircle className="size-3.5" />
                      Decline
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )
      ) : reportedItems.length === 0 ? (
        <div className="rounded-3xl border border-plum/10 bg-white p-10 text-center text-sm text-plum/65">
          No reported posts or replies right now.
        </div>
      ) : (
        <div className="space-y-4">
          {reportedItems.map((item) => {
            const key = `${item.targetKind}:${item.targetId}`
            return (
              <article key={key} className="rounded-3xl border border-plum/15 bg-white p-5 md:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-rose/55 px-3 py-0.5 text-xs font-medium uppercase tracking-wider text-plum">
                      {item.targetKind === 'post' ? 'Reported Post' : 'Reported Reply'}
                    </span>
                    <span className="text-xs font-medium text-plum/70">
                      {item.reportCount} {item.reportCount === 1 ? 'report' : 'reports'}
                    </span>
                    <span className="text-xs text-plum/55">
                      By {item.authorName} · {formatIsoDate(item.latestReportedAt)}
                    </span>
                  </div>
                  {item.postId && (
                    <Link
                      href={`/community/post/${item.postId}`}
                      className="text-xs font-medium text-plum underline underline-offset-4 hover:opacity-75"
                    >
                      View in forum
                    </Link>
                  )}
                </div>

                {item.title && <h3 className="mt-3 font-serif text-2xl text-plum">{item.title}</h3>}
                <p className="mt-2 whitespace-pre-line rounded-2xl bg-ivory/80 p-4 text-sm leading-relaxed text-plum/85">
                  {item.body}
                </p>

                {item.reasons.length > 0 && (
                  <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs text-plum/70">
                    <span className="font-medium">Reasons:</span>
                    {item.reasons.map((r) => (
                      <span key={r} className="rounded-full bg-lavender px-2.5 py-0.5">
                        {r}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-5 flex flex-wrap gap-2 border-t border-plum/10 pt-4">
                  <button
                    type="button"
                    disabled={busyKey === key}
                    onClick={() => handleRemoveContent(item)}
                    className="inline-flex h-10 items-center gap-1.5 rounded-full bg-plum px-5 text-xs font-medium text-ivory hover:bg-plum-deep disabled:opacity-50"
                  >
                    <Trash2 className="size-3.5" />
                    Remove {item.targetKind === 'post' ? 'Post' : 'Reply'}
                  </button>
                  <button
                    type="button"
                    disabled={busyKey === key}
                    onClick={() => handleDismissReport(item)}
                    className="inline-flex h-10 items-center gap-1.5 rounded-full border border-plum/20 px-5 text-xs font-medium text-plum hover:bg-lavender disabled:opacity-50"
                  >
                    Dismiss Report
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
