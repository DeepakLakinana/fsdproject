'use client'

import { useId, useState } from 'react'
import { Hash, Plus, Search } from 'lucide-react'
import { categories, type Message, type Room } from '@/lib/community-data'
import { cn } from '@/lib/utils'

export function RoomSidebar({
  rooms,
  messages,
  activeRoomId,
  onSelect,
  onCreate,
}: {
  rooms: Room[]
  messages: Record<string, Message[]>
  activeRoomId: string
  onSelect: (roomId: string) => void
  onCreate: () => void
}) {
  const [query, setQuery] = useState('')
  const searchId = useId()
  const q = query.trim().toLowerCase()
  const visible = q
    ? rooms.filter((r) => `${r.name} ${r.description}`.toLowerCase().includes(q))
    : rooms

  return (
    <div className="flex h-full flex-col">
      <div className="px-5 pb-4 pt-6">
        <div className="flex items-baseline justify-between">
          <h2 className="font-serif text-3xl leading-none">Rooms</h2>
          <span className="text-[0.65rem] uppercase tracking-[0.18em] text-plum/55">{rooms.length} open</span>
        </div>
        <label htmlFor={searchId} className="sr-only">
          Search rooms
        </label>
        <div className="relative mt-5">
          <Search aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-plum/45" />
          <input
            id={searchId}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search rooms and topics"
            className="w-full rounded-full border border-plum/15 bg-white/70 py-2.5 pl-10 pr-4 text-base placeholder:text-plum/45 focus-visible:border-plum focus-visible:outline-none sm:text-sm"
          />
        </div>
      </div>

      <nav aria-label="Community rooms" className="min-h-0 flex-1 overflow-y-auto px-3 pb-4">
        {categories.map((cat) => {
          const catRooms = visible.filter((r) => r.categoryId === cat.id)
          if (catRooms.length === 0) return null
          return (
            <section key={cat.id} aria-labelledby={`cat-${cat.id}`} className="mt-4 first:mt-0">
              <h3
                id={`cat-${cat.id}`}
                className="px-2 pb-1.5 text-[0.65rem] font-medium uppercase tracking-[0.2em] text-plum/55"
              >
                {cat.label}
              </h3>
              <ul className="space-y-0.5">
                {catRooms.map((room) => {
                  const active = room.id === activeRoomId
                  const last = messages[room.id]?.at(-1)
                  return (
                    <li key={room.id}>
                      <button
                        type="button"
                        onClick={() => onSelect(room.id)}
                        aria-current={active ? 'true' : undefined}
                        className={cn(
                          'group flex w-full items-start gap-2.5 rounded-xl px-2.5 py-2.5 text-left transition-colors',
                          active ? 'bg-plum text-ivory' : 'hover:bg-lavender/70',
                        )}
                      >
                        <Hash
                          aria-hidden="true"
                          className={cn('mt-0.5 size-4 shrink-0', active ? 'text-rose' : 'text-plum/40')}
                        />
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-2">
                            <span className="truncate text-sm font-medium">{room.name}</span>
                            {room.userCreated && (
                              <span
                                className={cn(
                                  'rounded-full px-1.5 text-[0.6rem] uppercase tracking-wider',
                                  active ? 'bg-ivory/15' : 'bg-rose/40',
                                )}
                              >
                                New
                              </span>
                            )}
                          </span>
                          <span
                            className={cn(
                              'mt-0.5 block truncate text-xs',
                              active ? 'text-ivory/65' : 'text-plum/55',
                            )}
                          >
                            {last ? `${last.author}: ${last.body}` : 'No messages yet'}
                          </span>
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </section>
          )
        })}
        {visible.length === 0 && (
          <p className="px-2 py-6 text-sm text-plum/60">
            No rooms match &ldquo;{query}&rdquo;. You could start one.
          </p>
        )}
      </nav>

      <div className="border-t border-plum/10 p-4">
        <button
          type="button"
          onClick={onCreate}
          className="flex w-full items-center justify-center gap-2 rounded-full border border-plum/25 py-2.5 text-sm font-medium transition-colors hover:border-plum hover:bg-plum hover:text-ivory"
        >
          <Plus aria-hidden="true" className="size-4" />
          Create a room
        </button>
      </div>
    </div>
  )
}
