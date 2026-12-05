import Link from 'next/link'
import { ArrowUpRight, Pin, ShieldCheck } from 'lucide-react'
import { categories, guidelines, type Room } from '@/lib/community-data'

export function RoomDetails({ room, messageCount }: { room: Room; messageCount: number }) {
  const category = categories.find((c) => c.id === room.categoryId)?.label

  return (
    <div className="h-full overflow-y-auto px-6 pb-8 pt-6">
      <p className="text-[0.65rem] font-medium uppercase tracking-[0.2em] text-plum/55">{category}</p>
      <h2 className="mt-2 font-serif text-3xl leading-tight text-balance">{room.name}</h2>
      <p className="mt-3 text-sm leading-relaxed text-plum/75">{room.description}</p>

      <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-plum/10 bg-plum/10 text-sm">
        <div className="bg-ivory p-3">
          <dt className="text-[0.65rem] uppercase tracking-[0.16em] text-plum/55">Members</dt>
          <dd className="mt-1 font-serif text-2xl">
            {room.userCreated ? '1' : room.sampleMembers.toLocaleString('en-US')}
          </dd>
        </div>
        <div className="bg-ivory p-3">
          <dt className="text-[0.65rem] uppercase tracking-[0.16em] text-plum/55">Messages</dt>
          <dd className="mt-1 font-serif text-2xl">{messageCount}</dd>
        </div>
        <div className="col-span-2 bg-ivory p-3">
          <dt className="text-[0.65rem] uppercase tracking-[0.16em] text-plum/55">Started by</dt>
          <dd className="mt-1">{room.createdBy}</dd>
        </div>
      </dl>
      <p className="mt-2 text-[0.7rem] text-plum/50">Member and message counts are demo figures.</p>

      {room.pinned && (
        <div className="mt-6 rounded-xl bg-rose/25 p-4">
          <p className="flex items-center gap-2 text-[0.65rem] font-medium uppercase tracking-[0.18em]">
            <Pin aria-hidden="true" className="size-3.5" />
            Pinned by hosts
          </p>
          <p className="mt-2 text-sm leading-relaxed text-plum/85">{room.pinned}</p>
        </div>
      )}

      <section aria-labelledby="guidelines-title" className="mt-8">
        <h3 id="guidelines-title" className="flex items-center gap-2 font-serif text-xl">
          <ShieldCheck aria-hidden="true" className="size-4 text-plum/70" />
          Community guidelines
        </h3>
        <ol className="mt-3 space-y-3">
          {guidelines.map((g, i) => (
            <li key={g} className="grid grid-cols-[1.5rem_1fr] text-sm leading-relaxed text-plum/80">
              <span className="pt-0.5 text-[0.65rem] tracking-[0.16em] text-plum/45">
                {String(i + 1).padStart(2, '0')}
              </span>
              {g}
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="more-help-title" className="mt-8 rounded-xl bg-plum p-5 text-ivory">
        <h3 id="more-help-title" className="font-serif text-xl">
          Need more than peer support?
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-ivory/75">
          Members aren&apos;t professionals. If you are in immediate danger, contact your local emergency
          number.
        </p>
        <ul className="mt-4 space-y-2 text-sm">
          <li>
            <Link href="/support" className="group inline-flex items-center gap-1.5 text-rose hover:underline">
              Find professional support
              <ArrowUpRight aria-hidden="true" className="size-3.5" />
            </Link>
          </li>
          <li>
            <Link href="/resources" className="group inline-flex items-center gap-1.5 text-rose hover:underline">
              Browse safety resources
              <ArrowUpRight aria-hidden="true" className="size-3.5" />
            </Link>
          </li>
        </ul>
      </section>
    </div>
  )
}
