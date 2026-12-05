'use client'

import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Info, PanelLeft, UserRound, X } from 'lucide-react'
import { categories } from '@/lib/community-data'
import { EASE } from '@/components/motion/primitives'
import { useCommunity } from './use-community'
import { RoomSidebar } from './room-sidebar'
import { RoomDetails } from './room-details'
import { MessageItem } from './message-item'
import { Composer } from './composer'
import { CreateRoomDialog, ProfileDialog } from './dialogs'

type Drawer = 'rooms' | 'details' | null

export function CommunityApp() {
  const { state, dispatch, activeRoom, activeMessages } = useCommunity()
  const [drawer, setDrawer] = useState<Drawer>(null)
  const [createOpen, setCreateOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const listRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const replyTo = activeMessages.find((m) => m.id === state.replyToId)
  const category = categories.find((c) => c.id === activeRoom.categoryId)?.label

  useEffect(() => {
    const list = listRef.current
    if (list) list.scrollTo({ top: list.scrollHeight, behavior: 'smooth' })
  }, [activeRoom.id, activeMessages.length])

  useEffect(() => {
    if (!drawer) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setDrawer(null)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [drawer])

  function selectRoom(roomId: string) {
    dispatch({ type: 'select-room', roomId })
    setDrawer(null)
  }

  function openCreate() {
    setDrawer(null)
    setCreateOpen(true)
  }

  const sidebar = (
    <RoomSidebar
      rooms={state.rooms}
      messages={state.messages}
      activeRoomId={activeRoom.id}
      onSelect={selectRoom}
      onCreate={openCreate}
    />
  )
  const details = <RoomDetails room={activeRoom} messageCount={activeMessages.length} />

  return (
    <div className="relative mx-auto flex h-[calc(100dvh-4.5rem)] max-w-[1600px] overflow-hidden border-y border-plum/10 md:h-[calc(100dvh-5rem)] lg:mx-10 lg:mb-10 lg:h-[calc(100dvh-7.5rem)] lg:rounded-3xl lg:border">
      <aside aria-label="Rooms" className="hidden w-72 shrink-0 border-r border-plum/10 bg-lavender/35 lg:block">
        {sidebar}
      </aside>

      <section aria-labelledby="room-title" className="flex min-w-0 flex-1 flex-col bg-ivory">
        <header className="flex items-center gap-2 border-b border-plum/10 px-3 py-3 md:px-6">
          <button
            type="button"
            onClick={() => setDrawer('rooms')}
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-full hover:bg-lavender lg:hidden"
          >
            <PanelLeft aria-hidden="true" className="size-5" />
            <span className="sr-only">Show rooms</span>
          </button>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[0.65rem] font-medium uppercase tracking-[0.2em] text-plum/55">{category}</p>
            <AnimatePresence mode="wait" initial={false}>
              <motion.h1
                key={activeRoom.id}
                id="room-title"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3, ease: EASE }}
                className="truncate font-serif text-2xl leading-tight md:text-3xl"
              >
                {activeRoom.name}
              </motion.h1>
            </AnimatePresence>
          </div>
          <button
            type="button"
            onClick={() => setProfileOpen(true)}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-plum/15 px-3 text-sm hover:border-plum/40 hover:bg-white"
          >
            <UserRound aria-hidden="true" className="size-4" />
            <span className="hidden max-w-28 truncate sm:inline">
              {state.profile.anonymous ? 'Anonymous' : state.profile.name}
            </span>
            <span className="sr-only sm:hidden">Edit display profile</span>
          </button>
          <button
            type="button"
            onClick={() => setDrawer('details')}
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-full hover:bg-lavender xl:hidden"
          >
            <Info aria-hidden="true" className="size-5" />
            <span className="sr-only">Room details and guidelines</span>
          </button>
        </header>

        <div ref={listRef} className="min-h-0 flex-1 overflow-y-auto px-4 py-6 md:px-8">
          <p className="mx-auto mb-8 max-w-lg rounded-full bg-lavender/70 px-4 py-2 text-center text-xs leading-relaxed text-plum/75">
            <span className="font-medium text-plum">Demo conversation.</span> Members and messages are sample
            content. What you post stays in this tab and isn&apos;t shared with anyone.
          </p>

          {activeMessages.length === 0 ? (
            <div className="mx-auto max-w-sm py-16 text-center">
              <p className="font-serif text-3xl">A quiet room, for now.</p>
              <p className="mt-3 text-sm leading-relaxed text-plum/65">{activeRoom.description}</p>
              <button
                type="button"
                onClick={() => textareaRef.current?.focus()}
                className="mt-6 rounded-full bg-plum px-5 py-2.5 text-sm font-medium text-ivory hover:bg-plum-deep"
              >
                Write the first message
              </button>
            </div>
          ) : (
            <ol aria-label={`Messages in ${activeRoom.name}`} className="space-y-6">
              {activeMessages.map((m) => (
                <MessageItem
                  key={m.id}
                  message={m}
                  parent={m.replyToId ? activeMessages.find((p) => p.id === m.replyToId) : undefined}
                  onReact={(kind) => dispatch({ type: 'react', messageId: m.id, kind })}
                  onReply={() => {
                    dispatch({ type: 'reply-to', messageId: m.id })
                    textareaRef.current?.focus()
                  }}
                />
              ))}
            </ol>
          )}
        </div>

        <Composer
          roomName={activeRoom.name}
          profile={state.profile}
          replyTo={replyTo}
          textareaRef={textareaRef}
          onCancelReply={() => dispatch({ type: 'reply-to', messageId: null })}
          onSend={(body) => dispatch({ type: 'send', body })}
          onToggleAnonymous={() =>
            dispatch({
              type: 'update-profile',
              profile: { ...state.profile, anonymous: !state.profile.anonymous },
            })
          }
        />
      </section>

      <aside aria-label="Room details" className="hidden w-80 shrink-0 border-l border-plum/10 bg-ivory xl:block">
        {details}
      </aside>

      <AnimatePresence>
        {drawer && (
          <>
            <motion.button
              type="button"
              aria-label="Close panel"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawer(null)}
              className="absolute inset-0 z-20 bg-plum-deep/35 backdrop-blur-[2px]"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={drawer === 'rooms' ? 'Rooms' : 'Room details'}
              initial={{ x: drawer === 'rooms' ? '-100%' : '100%' }}
              animate={{ x: 0 }}
              exit={{ x: drawer === 'rooms' ? '-100%' : '100%' }}
              transition={{ duration: 0.45, ease: EASE }}
              className={`absolute inset-y-0 z-30 w-[min(20rem,88%)] bg-ivory shadow-2xl ${
                drawer === 'rooms' ? 'left-0' : 'right-0'
              }`}
            >
              <button
                type="button"
                onClick={() => setDrawer(null)}
                className="absolute right-3 top-3 z-10 inline-flex size-9 items-center justify-center rounded-full hover:bg-lavender"
              >
                <X aria-hidden="true" className="size-4" />
                <span className="sr-only">Close</span>
              </button>
              {drawer === 'rooms' ? sidebar : details}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <CreateRoomDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        defaultCategory={activeRoom.categoryId}
        onCreate={(room) => dispatch({ type: 'create-room', ...room })}
      />
      <ProfileDialog
        key={profileOpen ? 'open' : 'closed'}
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        profile={state.profile}
        onSave={(profile) => dispatch({ type: 'update-profile', profile })}
      />
    </div>
  )
}
