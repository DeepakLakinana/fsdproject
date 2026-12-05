export type CategoryId = 'general' | 'safety' | 'wellness' | 'careers' | 'life'

export type ReactionKind = 'love' | 'support' | 'helpful'

export type Reaction = { count: number; mine: boolean }

export type Message = {
  id: string
  author: string
  authorTone: number
  anonymous: boolean
  own: boolean
  time: string
  body: string
  replyToId?: string
  reactions: Record<ReactionKind, Reaction>
}

export type Room = {
  id: string
  name: string
  categoryId: CategoryId
  description: string
  sampleMembers: number
  createdBy: string
  pinned?: string
  userCreated?: boolean
}

export const categories: { id: CategoryId; label: string }[] = [
  { id: 'general', label: 'General community' },
  { id: 'safety', label: 'Women’s safety' },
  { id: 'wellness', label: 'Mental wellness' },
  { id: 'careers', label: 'Education & careers' },
  { id: 'life', label: 'Relationships & life' },
]

export const reactionLabels: Record<ReactionKind, string> = {
  love: 'Love',
  support: 'Sending support',
  helpful: 'Helpful',
}

export const guidelines = [
  'Speak from your own experience, and listen to others without judgement.',
  'Keep personal details private — yours and other people’s.',
  'Advice is offered, never insisted on. Every situation is different.',
  'No harassment, shaming or unsolicited messages. Ever.',
  'If someone may be in danger, point them to emergency services first.',
]

function r(love = 0, support = 0, helpful = 0): Record<ReactionKind, Reaction> {
  return {
    love: { count: love, mine: false },
    support: { count: support, mine: false },
    helpful: { count: helpful, mine: false },
  }
}

export const initialRooms: Room[] = [
  {
    id: 'welcome',
    name: 'Welcome circle',
    categoryId: 'general',
    description: 'Introduce yourself, ask how things work, and say hello to new members.',
    sampleMembers: 1284,
    createdBy: 'SAHARA team',
    pinned: 'New here? Share as much or as little as you like. A first name or “Anonymous” is perfectly fine.',
  },
  {
    id: 'small-wins',
    name: 'Small wins',
    categoryId: 'general',
    description: 'The little moments of progress that deserve to be noticed.',
    sampleMembers: 642,
    createdBy: 'Leah',
  },
  {
    id: 'getting-home',
    name: 'Getting home safely',
    categoryId: 'safety',
    description: 'Routes, check-in rituals and practical habits for late commutes and travel.',
    sampleMembers: 918,
    createdBy: 'Priya',
    pinned: 'Please don’t share exact addresses or live locations in this room.',
  },
  {
    id: 'digital-safety',
    name: 'Digital safety',
    categoryId: 'safety',
    description: 'Privacy settings, unwanted contact, and keeping your accounts your own.',
    sampleMembers: 507,
    createdBy: 'Ines',
  },
  {
    id: 'quiet-hours',
    name: 'Quiet hours',
    categoryId: 'wellness',
    description: 'A slower room for anxious evenings, hard days and gentle check-ins.',
    sampleMembers: 733,
    createdBy: 'Noor',
    pinned: 'This is a peer space, not therapy. If you need professional help, visit Find Support.',
  },
  {
    id: 'returning-to-work',
    name: 'Returning to work',
    categoryId: 'careers',
    description: 'Career breaks, re-entry, negotiating and finding your footing again.',
    sampleMembers: 455,
    createdBy: 'Amara',
  },
  {
    id: 'study-together',
    name: 'Study together',
    categoryId: 'careers',
    description: 'Courses, scholarships, exam nerves and accountability partners.',
    sampleMembers: 381,
    createdBy: 'Mei',
  },
  {
    id: 'boundaries',
    name: 'Boundaries & relationships',
    categoryId: 'life',
    description: 'Family, friendships and partners — and learning to say what you need.',
    sampleMembers: 699,
    createdBy: 'Sofia',
  },
]

export const initialMessages: Record<string, Message[]> = {
  welcome: [
    {
      id: 'w1',
      author: 'Leah',
      authorTone: 0,
      anonymous: false,
      own: false,
      time: '8:42 AM',
      body: 'Good morning, everyone. If you joined this week — welcome. There’s no right way to start here. Lurking is allowed.',
      reactions: r(14, 3, 0),
    },
    {
      id: 'w2',
      author: 'Anonymous',
      authorTone: 4,
      anonymous: true,
      own: false,
      time: '8:57 AM',
      body: 'First post. I moved cities a month ago and I don’t really know anyone yet. Just nice to see other people awake this early.',
      reactions: r(9, 11, 0),
    },
    {
      id: 'w3',
      author: 'Amara',
      authorTone: 2,
      anonymous: false,
      own: false,
      time: '9:04 AM',
      body: 'Moving alone is so much harder than people admit. The “New to the city” thread in Small wins helped me a lot when I arrived — happy to point you to it.',
      replyToId: 'w2',
      reactions: r(6, 2, 4),
    },
    {
      id: 'w4',
      author: 'Noor',
      authorTone: 3,
      anonymous: false,
      own: false,
      time: '9:16 AM',
      body: 'Seconding Amara. Also: it’s okay if it takes months to feel at home. You’re doing it.',
      replyToId: 'w2',
      reactions: r(8, 5, 0),
    },
  ],
  'small-wins': [
    {
      id: 's1',
      author: 'Mei',
      authorTone: 1,
      anonymous: false,
      own: false,
      time: 'Yesterday',
      body: 'Finally sent the email I’d been drafting for two weeks. That’s it, that’s the win.',
      reactions: r(21, 4, 0),
    },
    {
      id: 's2',
      author: 'Sofia',
      authorTone: 5,
      anonymous: false,
      own: false,
      time: 'Yesterday',
      body: 'Went for a walk by myself at lunch instead of eating at my desk. Small, but it felt like mine.',
      reactions: r(15, 2, 1),
    },
  ],
  'getting-home': [
    {
      id: 'g1',
      author: 'Priya',
      authorTone: 2,
      anonymous: false,
      own: false,
      time: '7:30 PM',
      body: 'Sharing a habit that’s helped me: I text one friend “leaving now” and “home” — nothing else. She knows to call if the second one doesn’t arrive within the hour.',
      reactions: r(12, 0, 27),
    },
    {
      id: 'g2',
      author: 'Anonymous',
      authorTone: 4,
      anonymous: true,
      own: false,
      time: '7:48 PM',
      body: 'Does anyone else feel silly doing things like this? I always worry I’m overreacting.',
      reactions: r(4, 18, 0),
    },
    {
      id: 'g3',
      author: 'Ines',
      authorTone: 0,
      anonymous: false,
      own: false,
      time: '7:55 PM',
      body: 'Not silly at all. Your instincts are information. Taking a small step to feel safer is never overreacting.',
      replyToId: 'g2',
      reactions: r(19, 9, 6),
    },
  ],
  'digital-safety': [
    {
      id: 'd1',
      author: 'Ines',
      authorTone: 0,
      anonymous: false,
      own: false,
      time: 'Mon',
      body: 'Reminder that most phones have a “safety check” or sharing review in settings. Worth five minutes to see which apps and people can see your location.',
      reactions: r(5, 0, 22),
    },
  ],
  'quiet-hours': [
    {
      id: 'q1',
      author: 'Noor',
      authorTone: 3,
      anonymous: false,
      own: false,
      time: '11:02 PM',
      body: 'Evening, quiet hours room. How is everyone holding up tonight? One word answers welcome.',
      reactions: r(7, 3, 0),
    },
    {
      id: 'q2',
      author: 'Anonymous',
      authorTone: 4,
      anonymous: true,
      own: false,
      time: '11:09 PM',
      body: 'Tired. But here.',
      replyToId: 'q1',
      reactions: r(16, 12, 0),
    },
  ],
  'returning-to-work': [
    {
      id: 'r1',
      author: 'Amara',
      authorTone: 2,
      anonymous: false,
      own: false,
      time: 'Tue',
      body: 'Three years out after having my son, and I have an interview Thursday. How did you all explain the gap?',
      reactions: r(3, 8, 0),
    },
    {
      id: 'r2',
      author: 'Leah',
      authorTone: 0,
      anonymous: false,
      own: false,
      time: 'Tue',
      body: 'Plainly and without apology: “I took time to care for my family, and I’m ready to return.” Then move straight to what you can do for them. Good luck!',
      replyToId: 'r1',
      reactions: r(10, 2, 14),
    },
  ],
  'study-together': [
    {
      id: 'st1',
      author: 'Mei',
      authorTone: 1,
      anonymous: false,
      own: false,
      time: 'Sun',
      body: 'Anyone want to do a 25-minute focus sprint this evening? I’ll post here when I start and when I finish.',
      reactions: r(6, 0, 3),
    },
  ],
  boundaries: [
    {
      id: 'b1',
      author: 'Sofia',
      authorTone: 5,
      anonymous: false,
      own: false,
      time: 'Wed',
      body: 'Practising a sentence for the holidays: “I’m not going to discuss that, but I’d love to hear about your garden.” Anyone else rehearse these?',
      reactions: r(13, 1, 17),
    },
  ],
}

export const avatarTones = [
  'bg-rose/60 text-plum',
  'bg-lavender text-plum',
  'bg-plum/15 text-plum',
  'bg-[#e9d6c4] text-plum',
  'bg-plum text-ivory',
  'bg-[#d9c8de] text-plum',
]
