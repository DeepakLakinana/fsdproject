'use client'

import { useReducer } from 'react'
import {
  initialMessages,
  initialRooms,
  type CategoryId,
  type Message,
  type ReactionKind,
  type Room,
} from '@/lib/community-data'

export type Profile = { name: string; anonymous: boolean }

type State = {
  rooms: Room[]
  messages: Record<string, Message[]>
  activeRoomId: string
  replyToId: string | null
  profile: Profile
}

type Action =
  | { type: 'select-room'; roomId: string }
  | { type: 'send'; body: string }
  | { type: 'react'; messageId: string; kind: ReactionKind }
  | { type: 'reply-to'; messageId: string | null }
  | { type: 'create-room'; name: string; categoryId: CategoryId; description: string }
  | { type: 'update-profile'; profile: Profile }

function emptyReactions(): Message['reactions'] {
  return {
    love: { count: 0, mine: false },
    support: { count: 0, mine: false },
    helpful: { count: 0, mine: false },
  }
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'select-room':
      return { ...state, activeRoomId: action.roomId, replyToId: null }

    case 'send': {
      const { profile, activeRoomId } = state
      const message: Message = {
        id: crypto.randomUUID(),
        author: profile.anonymous ? 'Anonymous' : profile.name,
        authorTone: 1,
        anonymous: profile.anonymous,
        own: true,
        time: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
        body: action.body,
        replyToId: state.replyToId ?? undefined,
        reactions: emptyReactions(),
      }
      return {
        ...state,
        replyToId: null,
        messages: {
          ...state.messages,
          [activeRoomId]: [...(state.messages[activeRoomId] ?? []), message],
        },
      }
    }

    case 'react': {
      const roomMessages = state.messages[state.activeRoomId] ?? []
      return {
        ...state,
        messages: {
          ...state.messages,
          [state.activeRoomId]: roomMessages.map((m) => {
            if (m.id !== action.messageId) return m
            const current = m.reactions[action.kind]
            return {
              ...m,
              reactions: {
                ...m.reactions,
                [action.kind]: {
                  mine: !current.mine,
                  count: current.count + (current.mine ? -1 : 1),
                },
              },
            }
          }),
        },
      }
    }

    case 'reply-to':
      return { ...state, replyToId: action.messageId }

    case 'create-room': {
      const id = `room-${crypto.randomUUID().slice(0, 8)}`
      const room: Room = {
        id,
        name: action.name,
        categoryId: action.categoryId,
        description: action.description,
        sampleMembers: 1,
        createdBy: state.profile.anonymous ? 'Anonymous' : state.profile.name,
        userCreated: true,
      }
      return {
        ...state,
        rooms: [...state.rooms, room],
        messages: { ...state.messages, [id]: [] },
        activeRoomId: id,
        replyToId: null,
      }
    }

    case 'update-profile':
      return { ...state, profile: action.profile }
  }
}

export function useCommunity() {
  const [state, dispatch] = useReducer(reducer, undefined, () => ({
    rooms: initialRooms,
    messages: initialMessages,
    activeRoomId: initialRooms[0].id,
    replyToId: null,
    profile: { name: 'Guest', anonymous: false },
  }))

  const activeRoom = state.rooms.find((r) => r.id === state.activeRoomId) ?? state.rooms[0]
  const activeMessages = state.messages[activeRoom.id] ?? []

  return { state, dispatch, activeRoom, activeMessages }
}

export type CommunityDispatch = ReturnType<typeof useCommunity>['dispatch']
