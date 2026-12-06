'use client'

import { useEffect, useState } from 'react'
import { Calendar, CheckCircle2, HeartHandshake, MessageSquare, Phone, Stethoscope, Video, X } from 'lucide-react'

type SupportType = 'therapist' | 'astrae_member'
type SessionFormat = 'video' | 'audio' | 'chat'

type BookingItem = {
  id: string
  supportType: SupportType
  specialistName: string
  format: SessionFormat
  date: string
  timeSlot: string
  clientName: string
  contactEmail: string
  note: string
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled'
}

type ProviderOption = { name: string; role: string }

const DEFAULT_PROVIDERS: Record<SupportType, ProviderOption[]> = {
  therapist: [
    { name: 'Dr. Meera Nair', role: 'Clinical Psychologist · Trauma & Anxiety' },
    { name: 'Dr. Ananya Rao', role: 'Counselling Therapist · Relationships & Stress' },
    { name: 'Dr. Shalini Verma', role: 'Psychotherapist · Grief, Burnout & Recovery' },
    { name: 'Dr. Farah Siddiqui', role: 'Trauma-Informed Specialist · Emotional Safety' },
    { name: 'Dr. Nandini Iyer', role: 'Behavioral Therapist · Panic, Sleep & Boundaries' },
  ],
  astrae_member: [
    { name: 'Kavya Sharma', role: 'ASTRAE Support Worker · Safety Planning' },
    { name: 'Rhea Deshmukh', role: 'ASTRAE Peer Advocate · Guided Listening' },
    { name: 'Zoya Khan', role: 'ASTRAE Community Lead · Workplace & Legal Pathways' },
    { name: 'Neha Kulkarni', role: 'ASTRAE Care Coordinator · First-Step Guidance' },
    { name: 'Diya Menon', role: 'ASTRAE Peer Listener · Everyday Check-ins' },
  ],
}

const TIME_SLOTS = ['10:00 AM', '12:30 PM', '03:00 PM', '05:30 PM', '07:30 PM']

const FORMATS: { key: SessionFormat; label: string; icon: typeof Video }[] = [
  { key: 'video', label: 'Video', icon: Video },
  { key: 'audio', label: 'Voice', icon: Phone },
  { key: 'chat', label: 'Chat', icon: MessageSquare },
]

export function SupportBookingForm() {
  const [providers, setProviders] = useState<Record<SupportType, ProviderOption[]>>(DEFAULT_PROVIDERS)
  const [supportType, setSupportType] = useState<SupportType>('therapist')
  const [specialistName, setSpecialistName] = useState(DEFAULT_PROVIDERS.therapist[0].name)
  const [format, setFormat] = useState<SessionFormat>('video')
  const [minDate, setMinDate] = useState('')
  const [date, setDate] = useState('')
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0])
  const [clientName, setClientName] = useState('')
  const [contactEmail, setContactEmail] = useState('')
  const [note, setNote] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [confirmed, setConfirmed] = useState<BookingItem | null>(null)
  const [bookings, setBookings] = useState<BookingItem[]>([])

  useEffect(() => {
    const now = Date.now()
    const todayIso = new Date(now).toISOString().slice(0, 10)
    const tomorrowIso = new Date(now + 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
    setMinDate(todayIso)
    setDate((prev) => prev || tomorrowIso)

    fetch('/api/bookings', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            bookings?: BookingItem[]
            providers?: Record<SupportType, ProviderOption[]>
            user?: { name: string; email: string } | null
          } | null,
        ) => {
          if (data?.bookings) setBookings(data.bookings)
          if (data?.providers?.therapist?.length && data?.providers?.astrae_member?.length) {
            setProviders(data.providers)
          }
          if (data?.user) {
            setClientName((prev) => prev || data.user!.name)
            setContactEmail((prev) => prev || data.user!.email)
          }
        },
      )
      .catch(() => {
        // Fail silently
      })
  }, [])

  function handleTypeChange(nextType: SupportType) {
    setSupportType(nextType)
    setSpecialistName(providers[nextType][0]?.name || DEFAULT_PROVIDERS[nextType][0].name)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          supportType,
          specialistName,
          format,
          date,
          timeSlot,
          clientName,
          contactEmail,
          note,
        }),
      })
      const data = (await res.json()) as { booking?: BookingItem; error?: string }
      if (!res.ok || !data.booking) {
        setError(data.error || 'Could not schedule appointment.')
        setSubmitting(false)
        return
      }

      setConfirmed(data.booking)
      setBookings((prev) => [data.booking!, ...prev])
      setNote('')
      setSubmitting(false)
    } catch {
      setError('Could not connect to server. Please try again.')
      setSubmitting(false)
    }
  }

  async function handleCancel(id: string) {
    const res = await fetch('/api/bookings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status: 'cancelled' }),
    })
    if (res.ok) {
      setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status: 'cancelled' } : b)))
      if (confirmed?.id === id) setConfirmed(null)
    }
  }

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-plum/15 bg-white p-6 shadow-sm md:p-8"
      >
        <div className="space-y-6">
          <div>
            <p className="mb-3 text-xs font-medium uppercase tracking-[0.18em] text-plum/60">
              1. Who would you like to speak with?
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => handleTypeChange('therapist')}
                className={`flex items-start gap-3.5 rounded-2xl border p-4 text-left transition-colors ${
                  supportType === 'therapist'
                    ? 'border-plum bg-lavender/65'
                    : 'border-plum/15 bg-ivory/50 hover:border-plum/35'
                }`}
              >
                <span className="mt-0.5 rounded-full bg-plum/10 p-2 text-plum">
                  <Stethoscope className="size-4" />
                </span>
                <div>
                  <p className="font-serif text-xl text-plum">Actual Therapist</p>
                  <p className="mt-1 text-xs leading-relaxed text-plum/70">
                    Licensed counselling for anxiety, stress, or trauma.
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleTypeChange('astrae_member')}
                className={`flex items-start gap-3.5 rounded-2xl border p-4 text-left transition-colors ${
                  supportType === 'astrae_member'
                    ? 'border-plum bg-lavender/65'
                    : 'border-plum/15 bg-ivory/50 hover:border-plum/35'
                }`}
              >
                <span className="mt-0.5 rounded-full bg-plum/10 p-2 text-plum">
                  <HeartHandshake className="size-4" />
                </span>
                <div>
                  <p className="font-serif text-xl text-plum">ASTRAE Team Member</p>
                  <p className="mt-1 text-xs leading-relaxed text-plum/70">
                    Trained ASTRAE worker for guidance & safety planning.
                  </p>
                </div>
              </button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="specialist"
                className="mb-1.5 block text-xs font-medium uppercase tracking-[0.16em] text-plum/65"
              >
                2. Select person
              </label>
              <select
                id="specialist"
                value={specialistName}
                onChange={(e) => setSpecialistName(e.target.value)}
                className="w-full rounded-xl border border-plum/20 bg-ivory/60 px-3.5 py-3 text-base text-plum focus:border-plum focus:outline-none sm:py-2.5 sm:text-sm"
              >
                {providers[supportType].map((person) => (
                  <option key={person.name} value={person.name}>
                    {person.name} — {person.role}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="mb-1.5 block text-xs font-medium uppercase tracking-[0.16em] text-plum/65">
                3. Session format
              </span>
              <div className="grid grid-cols-3 gap-2">
                {FORMATS.map(({ key, label, icon: Icon }) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setFormat(key)}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-medium transition-colors ${
                      format === key
                        ? 'border-plum bg-plum text-ivory'
                        : 'border-plum/20 bg-ivory/50 text-plum hover:border-plum/45'
                    }`}
                  >
                    <Icon className="size-3.5" />
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="apt-date"
                className="mb-1.5 block text-xs font-medium uppercase tracking-[0.16em] text-plum/65"
              >
                4. Preferred date
              </label>
              <input
                id="apt-date"
                type="date"
                required
                min={minDate || undefined}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl border border-plum/20 bg-ivory/60 px-3.5 py-3 text-base text-plum focus:border-plum focus:outline-none sm:py-2.5 sm:text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="apt-time"
                className="mb-1.5 block text-xs font-medium uppercase tracking-[0.16em] text-plum/65"
              >
                Time slot
              </label>
              <select
                id="apt-time"
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                className="w-full rounded-xl border border-plum/20 bg-ivory/60 px-3.5 py-3 text-base text-plum focus:border-plum focus:outline-none sm:py-2.5 sm:text-sm"
              >
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="apt-name"
                className="mb-1.5 block text-xs font-medium uppercase tracking-[0.16em] text-plum/65"
              >
                Your name (or alias)
              </label>
              <input
                id="apt-name"
                type="text"
                required
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Name or preferred alias"
                className="w-full rounded-xl border border-plum/20 bg-ivory/60 px-3.5 py-3 text-base text-plum placeholder:text-plum/40 focus:border-plum focus:outline-none sm:py-2.5 sm:text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="apt-email"
                className="mb-1.5 block text-xs font-medium uppercase tracking-[0.16em] text-plum/65"
              >
                Contact email
              </label>
              <input
                id="apt-email"
                type="email"
                required
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-plum/20 bg-ivory/60 px-3.5 py-3 text-base text-plum placeholder:text-plum/40 focus:border-plum focus:outline-none sm:py-2.5 sm:text-sm"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="apt-note"
              className="mb-1.5 block text-xs font-medium uppercase tracking-[0.16em] text-plum/65"
            >
              Brief note (optional)
            </label>
            <textarea
              id="apt-note"
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Anything you'd like them to know beforehand..."
              className="w-full resize-none rounded-xl border border-plum/20 bg-ivory/60 px-3.5 py-3 text-base text-plum placeholder:text-plum/40 focus:border-plum focus:outline-none sm:py-2.5 sm:text-sm"
            />
          </div>

          {error && (
            <div role="alert" className="rounded-xl border border-rose bg-rose/20 px-4 py-2.5 text-sm text-plum">
              {error}
            </div>
          )}

          {confirmed && (
            <div className="flex items-start gap-3 rounded-2xl border border-plum/15 bg-lavender/70 p-4 text-sm text-plum">
              <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-plum" />
              <div>
                <p className="font-semibold">Appointment request submitted</p>
                <p className="mt-0.5 text-plum/80">
                  {confirmed.specialistName} ({confirmed.supportType === 'therapist' ? 'Therapist' : 'ASTRAE Member'}) ·{' '}
                  {confirmed.date} at {confirmed.timeSlot} via {confirmed.format} (awaiting confirmation).
                </p>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-plum px-6 py-3 text-sm font-medium text-ivory transition-colors hover:bg-plum-deep disabled:opacity-60 sm:w-auto"
          >
            <Calendar className="size-4" />
            {submitting ? 'Booking…' : 'Book appointment'}
          </button>
        </div>
      </form>

      {bookings.length > 0 && (
        <div className="rounded-3xl border border-plum/10 bg-white/75 p-6">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-plum/60">Your appointments</p>
          <ul className="mt-4 divide-y divide-plum/10">
            {bookings.map((b) => (
              <li key={b.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                <div>
                  <p className="font-medium text-plum">
                    {b.specialistName}{' '}
                    <span className="text-xs font-normal text-plum/60">
                      ({b.supportType === 'therapist' ? 'Therapist' : 'ASTRAE Member'})
                    </span>
                  </p>
                  <p className="text-xs text-plum/65">
                    {b.date} · {b.timeSlot} · {b.format}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                      b.status === 'confirmed' || b.status === 'completed'
                        ? 'bg-lavender text-plum'
                        : b.status === 'pending'
                          ? 'bg-rose/45 text-plum'
                          : 'bg-plum/10 text-plum/55 line-through'
                    }`}
                  >
                    {b.status === 'pending' ? 'pending acceptance' : b.status === 'confirmed' ? 'accepted' : b.status}
                  </span>
                  {(b.status === 'pending' || b.status === 'confirmed') && (
                    <button
                      type="button"
                      onClick={() => handleCancel(b.id)}
                      className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs text-plum/60 hover:bg-rose/30 hover:text-plum"
                      title="Cancel appointment"
                    >
                      <X className="size-3.5" />
                      Cancel
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
