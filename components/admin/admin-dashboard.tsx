'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { Calendar, Check, CheckCircle2, Flag, Search, Stethoscope, Trash2, Users, XCircle } from 'lucide-react'

type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled'
type UserRole = 'member' | 'support_member' | 'therapist' | 'moderator' | 'admin'

type AdminBooking = {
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

type AdminUserItem = {
  id: string
  name: string
  email: string
  role: UserRole
  createdAt: string
}

const ROLE_LABELS: Record<UserRole, string> = {
  member: 'Member',
  support_member: 'ASTRAE Support Member',
  therapist: 'Licensed Therapist',
  moderator: 'Moderator',
  admin: 'Admin',
}

function formatIsoDate(ts: number): string {
  return new Date(ts).toISOString().slice(0, 10)
}

export function AdminDashboard() {
  const [tab, setTab] = useState<'appointments' | 'reports' | 'team' | 'members'>('appointments')
  const [teamFilter, setTeamFilter] = useState<'all' | 'therapist' | 'support_member'>('all')
  const [memberSearch, setMemberSearch] = useState('')
  const [bookings, setBookings] = useState<AdminBooking[]>([])
  const [reportedItems, setReportedItems] = useState<ReportedItem[]>([])
  const [users, setUsers] = useState<AdminUserItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [busyKey, setBusyKey] = useState<string | null>(null)

  async function loadAdminData() {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/admin', { cache: 'no-store' })
      const data = (await res.json()) as {
        bookings?: AdminBooking[]
        reportedItems?: ReportedItem[]
        users?: AdminUserItem[]
        error?: string
      }
      if (!res.ok) {
        setError(data.error || 'Could not load admin dashboard.')
        setLoading(false)
        return
      }
      setBookings(data.bookings || [])
      setReportedItems(data.reportedItems || [])
      setUsers(data.users || [])
      setLoading(false)
    } catch {
      setError('Failed to reach server.')
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAdminData()
  }, [])

  function showNotice(msg: string) {
    setNotice(msg)
    window.setTimeout(() => setNotice((curr) => (curr === msg ? null : curr)), 3000)
  }

  async function handleBookingStatus(bookingId: string, status: BookingStatus) {
    setBusyKey(bookingId)
    const res = await fetch('/api/admin', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'update_booking', bookingId, status }),
    })
    if (res.ok) {
      setBookings((prev) => prev.map((b) => (b.id === bookingId ? { ...b, status } : b)))
      showNotice(`Appointment marked ${status}.`)
    }
    setBusyKey(null)
  }

  async function handleRoleChange(userId: string, role: UserRole) {
    setBusyKey(`role:${userId}`)
    setError(null)
    const res = await fetch('/api/admin', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'update_role', userId, role }),
    })
    const data = (await res.json().catch(() => ({}))) as { error?: string }
    if (!res.ok) {
      setError(data.error || 'Could not update role.')
    } else {
      setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role } : u)))
      showNotice(`Role updated to ${ROLE_LABELS[role]}.`)
    }
    setBusyKey(null)
  }

  async function handleRemoveContent(item: ReportedItem) {
    const key = `${item.targetKind}:${item.targetId}`
    setBusyKey(key)
    const res = await fetch('/api/admin', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetKind: item.targetKind, targetId: item.targetId }),
    })
    if (res.ok) {
      setReportedItems((prev) =>
        prev.filter((r) => !(r.targetKind === item.targetKind && r.targetId === item.targetId)),
      )
      showNotice(`Removed reported ${item.targetKind}.`)
    }
    setBusyKey(null)
  }

  async function handleDismissReport(item: ReportedItem) {
    const key = `${item.targetKind}:${item.targetId}`
    setBusyKey(key)
    const res = await fetch('/api/admin', {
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
      showNotice('Report dismissed.')
    }
    setBusyKey(null)
  }

  const pendingOrActive = bookings.filter((b) => b.status === 'pending' || b.status === 'confirmed').length
  const teamUsers = useMemo(
    () => users.filter((u) => u.role === 'therapist' || u.role === 'support_member'),
    [users],
  )
  const filteredTeamUsers = useMemo(
    () => (teamFilter === 'all' ? teamUsers : teamUsers.filter((u) => u.role === teamFilter)),
    [teamFilter, teamUsers],
  )
  const memberUsers = useMemo(() => users.filter((u) => u.role === 'member'), [users])
  const filteredMembers = useMemo(() => {
    const q = memberSearch.trim().toLowerCase()
    if (!q) return memberUsers
    return memberUsers.filter(
      (m) => m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q),
    )
  }, [memberSearch, memberUsers])

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-plum/15 bg-white p-5">
          <p className="text-xs uppercase tracking-[0.16em] text-plum/55">Active Appointments</p>
          <p className="mt-2 font-serif text-4xl text-plum">{pendingOrActive}</p>
        </div>
        <div className="rounded-2xl border border-plum/15 bg-rose/35 p-5">
          <p className="text-xs uppercase tracking-[0.16em] text-plum/70">Reported Items</p>
          <p className="mt-2 font-serif text-4xl text-plum">{reportedItems.length}</p>
        </div>
        <div className="rounded-2xl border border-plum/15 bg-white p-5">
          <p className="text-xs uppercase tracking-[0.16em] text-plum/55">Registered Users</p>
          <p className="mt-2 font-serif text-4xl text-plum">{users.length}</p>
        </div>
      </div>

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
          Appointments ({bookings.length})
        </button>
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
          Reported Posts & Replies ({reportedItems.length})
        </button>
        {users.length > 0 && (
          <>
            <button
              type="button"
              onClick={() => setTab('team')}
              className={`inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-medium transition-colors ${
                tab === 'team'
                  ? 'bg-plum text-ivory'
                  : 'border border-plum/20 bg-white text-plum hover:bg-lavender'
              }`}
            >
              <Stethoscope className="size-4" />
              Therapists &amp; Support ({teamUsers.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('members')}
              className={`inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-medium transition-colors ${
                tab === 'members'
                  ? 'bg-plum text-ivory'
                  : 'border border-plum/20 bg-white text-plum hover:bg-lavender'
              }`}
            >
              <Users className="size-4" />
              Members ({memberUsers.length})
            </button>
          </>
        )}
      </div>

      {error && (
        <div role="alert" className="rounded-2xl border border-rose bg-rose/25 p-4 text-sm text-plum">
          {error}
        </div>
      )}

      {notice && (
        <div className="rounded-2xl border border-plum/15 bg-lavender p-4 text-sm font-medium text-plum">
          {notice}
        </div>
      )}

      {loading ? (
        <div className="rounded-3xl border border-plum/10 bg-white p-10 text-center text-sm text-plum/60">
          Loading admin records from MongoDB…
        </div>
      ) : tab === 'appointments' ? (
        bookings.length === 0 ? (
          <div className="rounded-3xl border border-plum/10 bg-white p-10 text-center text-sm text-plum/65">
            No appointments booked yet.
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map((b) => (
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
                            : 'bg-plum/10 text-plum/60 line-through'
                      }`}
                    >
                      {b.status === 'pending' ? 'pending acceptance' : b.status === 'confirmed' ? 'accepted' : b.status}
                    </span>
                    <span className="rounded-full border border-plum/15 px-3 py-0.5 text-xs text-plum/70">
                      {b.supportType === 'therapist' ? 'Therapist' : 'ASTRAE Member'}
                    </span>
                    <span className="text-xs text-plum/55">
                      {b.date} · {b.timeSlot} · {b.format}
                    </span>
                  </div>
                  <h3 className="font-serif text-2xl text-plum">
                    {b.clientName}{' '}
                    <span className="font-sans text-sm font-normal text-plum/65">({b.contactEmail})</span>
                  </h3>
                  <p className="text-sm text-plum/80">
                    With <strong>{b.specialistName}</strong>
                  </p>
                  {b.note && (
                    <p className="rounded-xl bg-ivory px-3 py-2 text-xs text-plum/75">Note: {b.note}</p>
                  )}
                </div>

                <div className="flex shrink-0 flex-wrap gap-2">
                  {(b.status === 'pending' || b.status === 'cancelled') && (
                    <button
                      type="button"
                      disabled={busyKey === b.id}
                      onClick={() => handleBookingStatus(b.id, 'confirmed')}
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
                      onClick={() => handleBookingStatus(b.id, 'completed')}
                      className="inline-flex h-10 items-center gap-1.5 rounded-full bg-lavender px-4 text-xs font-medium text-plum hover:bg-plum hover:text-ivory disabled:opacity-50"
                    >
                      <CheckCircle2 className="size-3.5" />
                      Complete
                    </button>
                  )}
                  {b.status !== 'cancelled' && (
                    <button
                      type="button"
                      disabled={busyKey === b.id}
                      onClick={() => handleBookingStatus(b.id, 'cancelled')}
                      className="inline-flex h-10 items-center gap-1.5 rounded-full border border-plum/25 px-4 text-xs font-medium text-plum hover:bg-rose/30 disabled:opacity-50"
                    >
                      <XCircle className="size-3.5" />
                      Cancel
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )
      ) : tab === 'reports' ? (
        reportedItems.length === 0 ? (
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
        )
      ) : tab === 'team' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-plum/70">
              Manage licensed therapists and ASTRAE support team members.
            </p>
            <div className="flex rounded-full border border-plum/15 bg-white p-1 text-xs">
              <button
                type="button"
                onClick={() => setTeamFilter('all')}
                className={`rounded-full px-3.5 py-1.5 font-medium transition-colors ${
                  teamFilter === 'all' ? 'bg-plum text-ivory' : 'text-plum/70 hover:text-plum'
                }`}
              >
                All ({teamUsers.length})
              </button>
              <button
                type="button"
                onClick={() => setTeamFilter('therapist')}
                className={`rounded-full px-3.5 py-1.5 font-medium transition-colors ${
                  teamFilter === 'therapist' ? 'bg-plum text-ivory' : 'text-plum/70 hover:text-plum'
                }`}
              >
                Therapists
              </button>
              <button
                type="button"
                onClick={() => setTeamFilter('support_member')}
                className={`rounded-full px-3.5 py-1.5 font-medium transition-colors ${
                  teamFilter === 'support_member' ? 'bg-plum text-ivory' : 'text-plum/70 hover:text-plum'
                }`}
              >
                Support Members
              </button>
            </div>
          </div>

          {filteredTeamUsers.length === 0 ? (
            <div className="rounded-3xl border border-plum/10 bg-white p-10 text-center text-sm text-plum/65">
              No therapists or support members in this filter yet.
            </div>
          ) : (
            <div className="space-y-3">
              {filteredTeamUsers.map((u) => (
                <article
                  key={u.id}
                  className="flex flex-col justify-between gap-4 rounded-3xl border border-plum/15 bg-white p-5 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-serif text-2xl text-plum">{u.name}</h3>
                      <span className="rounded-full bg-lavender px-3 py-0.5 text-xs font-medium text-plum">
                        {ROLE_LABELS[u.role] || u.role}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-plum/65">
                      {u.email} {u.createdAt ? `· Joined ${u.createdAt}` : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <label htmlFor={`role-${u.id}`} className="text-xs font-medium text-plum/65">
                      Role:
                    </label>
                    <select
                      id={`role-${u.id}`}
                      value={u.role}
                      disabled={busyKey === `role:${u.id}`}
                      onChange={(e) => handleRoleChange(u.id, e.target.value as UserRole)}
                      className="rounded-xl border border-plum/20 bg-ivory/60 px-3 py-2 text-base text-plum focus:border-plum focus:outline-none sm:text-sm"
                    >
                      <option value="therapist">Licensed Therapist</option>
                      <option value="support_member">ASTRAE Support Member</option>
                      <option value="member">Member</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <p className="text-sm text-plum/70">
              Community members ({memberUsers.length}). Search to promote a member to Support Member or Therapist.
            </p>
            <div className="relative w-full sm:w-72">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-plum/45"
              />
              <input
                type="search"
                value={memberSearch}
                onChange={(e) => setMemberSearch(e.target.value)}
                placeholder="Search members by name or email..."
                className="h-10 w-full rounded-full border border-plum/20 bg-white pl-10 pr-4 text-base text-plum placeholder:text-plum/45 focus:border-plum focus:outline-none sm:text-sm"
              />
            </div>
          </div>

          {filteredMembers.length === 0 ? (
            <div className="rounded-3xl border border-plum/10 bg-white p-10 text-center text-sm text-plum/65">
              {memberSearch ? 'No members match that search.' : 'No regular members registered yet.'}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredMembers.map((u) => (
                <article
                  key={u.id}
                  className="flex flex-col justify-between gap-4 rounded-3xl border border-plum/15 bg-white p-5 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-serif text-2xl text-plum">{u.name}</h3>
                      <span className="rounded-full border border-plum/15 px-3 py-0.5 text-xs font-medium text-plum/70">
                        Member
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-plum/65">
                      {u.email} {u.createdAt ? `· Joined ${u.createdAt}` : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <label htmlFor={`role-${u.id}`} className="text-xs font-medium text-plum/65">
                      Role:
                    </label>
                    <select
                      id={`role-${u.id}`}
                      value={u.role}
                      disabled={busyKey === `role:${u.id}`}
                      onChange={(e) => handleRoleChange(u.id, e.target.value as UserRole)}
                      className="rounded-xl border border-plum/20 bg-ivory/60 px-3 py-2 text-base text-plum focus:border-plum focus:outline-none sm:text-sm"
                    >
                      <option value="member">Member</option>
                      <option value="support_member">ASTRAE Support Member</option>
                      <option value="therapist">Licensed Therapist</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
