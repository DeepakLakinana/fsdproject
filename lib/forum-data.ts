export type CategorySlug = 'safety' | 'wellness' | 'career' | 'relationships' | 'general'

export type Category = {
  slug: CategorySlug
  name: string
  short: string
  description: string
}

export type Author = {
  name: string
  anonymous: boolean
}

export type Post = {
  id: string
  categorySlug: CategorySlug
  author: Author
  authorId: string
  createdAt: number
  title: string
  body: string
  image?: { src: string; alt: string }
  baseScore: number
  isSample: boolean
}

export type Comment = {
  id: string
  postId: string
  parentCommentId: string | null
  author: Author
  authorId: string
  createdAt: number
  body: string
  baseScore: number
  isSample: boolean
}

export type SortKey = 'popular' | 'new' | 'discussed'

export const sortOptions: { key: SortKey; label: string }[] = [
  { key: 'popular', label: 'Popular' },
  { key: 'new', label: 'New' },
  { key: 'discussed', label: 'Most Discussed' },
]

export type Profile = {
  name: string
  anonymous: boolean
}

export const DEFAULT_PROFILE: Profile = {
  name: 'Guest',
  anonymous: false,
}

export const trendingTopics: { label: string; query: string }[] = [
  { label: 'Getting home safely', query: 'getting home' },
  { label: 'Boundaries', query: 'boundary' },
  { label: 'Career breaks', query: 'career' },
  { label: 'Location privacy', query: 'location' },
  { label: 'Supporting a friend', query: 'support' },
]

export const categories: Category[] = [
  {
    slug: 'safety',
    name: 'Women’s Safety',
    short: 'Safety',
    description: 'Commutes, instincts, safety plans and digital privacy.',
  },
  {
    slug: 'wellness',
    name: 'Mental Wellness',
    short: 'Wellness',
    description: 'Rest, anxiety, grief and the small things that help.',
  },
  {
    slug: 'career',
    name: 'Education & Career',
    short: 'Career',
    description: 'Study, workplaces, boundaries and returning to work.',
  },
  {
    slug: 'relationships',
    name: 'Relationships',
    short: 'Relationships',
    description: 'Friends, family, partners and knowing what’s okay.',
  },
  {
    slug: 'general',
    name: 'General Discussions',
    short: 'General',
    description: 'Introductions, small wins and everything in between.',
  },
]

export const categoryBySlug = Object.fromEntries(categories.map((c) => [c.slug, c])) as Record<
  CategorySlug,
  Category
>

export const CURRENT_USER_ID = 'you'
export const CURRENT_USER_NAME = 'Guest'

export const guidelines = [
  'Speak from your own experience and listen without judgement.',
  'Keep personal details private — yours and other people’s.',
  'Offer advice gently; never insist on it.',
  'Report anything that feels unsafe. Moderators review every report.',
  'ASTRAE is not an emergency service. In danger, call your local emergency number.',
]

const MIN = 60_000
const HOUR = 60 * MIN
const DAY = 24 * HOUR

const sample = (name: string): Author => ({ name, anonymous: false })
const anon: Author = { name: 'Anonymous', anonymous: true }

export function createSampleData(now: number) {
  const posts: Post[] = [
    {
      id: 'p1',
      categorySlug: 'safety',
      author: sample('Sample · Amara'),
      authorId: 's-amara',
      createdAt: now - 3 * HOUR,
      title: 'What small rituals help you feel safer getting home late?',
      body: 'I finish work after 10pm three nights a week. I already share my location with my sister, but I’d love to hear the little habits other people rely on — routes, apps, check-ins, anything. No tip is too small.',
      image: { src: '/images/evening.png', alt: 'A quiet city street at dusk with warm lamplight' },
      baseScore: 142,
      isSample: true,
    },
    {
      id: 'p2',
      categorySlug: 'wellness',
      author: anon,
      authorId: 's-anon-1',
      createdAt: now - 7 * HOUR,
      title: 'Is it normal to feel exhausted after finally setting a boundary?',
      body: 'I told a family member I wouldn’t be discussing my relationship with them anymore. It went better than expected, but I’ve felt completely drained for two days. Has anyone else experienced this?',
      baseScore: 96,
      isSample: true,
    },
    {
      id: 'p3',
      categorySlug: 'career',
      author: sample('Sample · Leah'),
      authorId: 's-leah',
      createdAt: now - 1 * DAY,
      title: 'Returning to work after four years — how do you explain the gap?',
      body: 'I stepped away to care for my mother. Interviews start next month and I keep rehearsing apologetic answers. How have you framed a career break with confidence?',
      baseScore: 78,
      isSample: true,
    },
    {
      id: 'p4',
      categorySlug: 'general',
      author: sample('Sample · Noor'),
      authorId: 's-noor',
      createdAt: now - 26 * MIN,
      title: 'Small win: I went to a café alone and actually enjoyed it',
      body: 'Something I’ve avoided for years. Brought a book, ordered the cardamom bun, stayed an hour. Sharing in case anyone else is working up to something like this.',
      image: { src: '/images/gathering.png', alt: 'A softly lit café table with a book and a cup of tea' },
      baseScore: 61,
      isSample: true,
    },
    {
      id: 'p5',
      categorySlug: 'relationships',
      author: anon,
      authorId: 's-anon-2',
      createdAt: now - 2 * DAY,
      title: 'How do I support a friend without pushing her away?',
      body: 'A close friend’s partner seems very controlling — checking her phone, deciding who she sees. She brushes it off when I ask. I don’t want to lose her trust. What has helped you, from either side?',
      baseScore: 118,
      isSample: true,
    },
    {
      id: 'p6',
      categorySlug: 'safety',
      author: sample('Sample · Ines'),
      authorId: 's-ines',
      createdAt: now - 3 * DAY,
      title: 'A reminder to check which apps can see your location',
      body: 'I did a settings audit this weekend and found three apps with “always” location access I’d forgotten about. Took ten minutes. Worth doing every few months.',
      baseScore: 54,
      isSample: true,
    },
  ]

  const c = (
    id: string,
    postId: string,
    parentCommentId: string | null,
    author: Author,
    authorId: string,
    minutesAgo: number,
    baseScore: number,
    body: string,
  ): Comment => ({
    id,
    postId,
    parentCommentId,
    author,
    authorId,
    createdAt: now - minutesAgo * MIN,
    body,
    baseScore,
    isSample: true,
  })

  const comments: Comment[] = [
    c('c1', 'p1', null, sample('Sample · Ines'), 's-ines', 160, 48, 'I keep my keys in my hand and walk the brighter street even if it adds five minutes. And I text a single dot to my flatmate when I’m at the door — she knows what it means.'),
    c('c2', 'p1', 'c1', sample('Sample · Amara'), 's-amara', 150, 21, 'The single dot is such a good idea. Low effort, no explaining. Stealing this.'),
    c('c3', 'p1', 'c2', anon, 's-anon-3', 140, 12, 'My sister and I use a word instead. If I send “pineapple” it means call me with an excuse to leave.'),
    c('c4', 'p1', 'c3', sample('Sample · Noor'), 's-noor', 120, 9, 'A code word for “call me now” is something every group chat should agree on.'),
    c('c5', 'p1', 'c4', sample('Sample · Leah'), 's-leah', 100, 4, 'Agreed. We set ours up after a bad night out and I’ve used it twice since.'),
    c('c6', 'p1', 'c5', anon, 's-anon-4', 90, 2, 'Thank you all for normalising this. I always felt silly asking.'),
    c('c7', 'p1', null, sample('Sample · Leah'), 's-leah', 130, 31, 'Sitting near the driver on night buses. And I’ve stopped feeling bad about getting off a stop early if something feels off.'),
    c('c8', 'p1', 'c7', sample('Sample · Amara'), 's-amara', 110, 8, 'Trusting the “something feels off” feeling is the hardest part for me. Good to hear it said out loud.'),
    c('c9', 'p1', null, anon, 's-anon-5', 60, 14, 'Phones with an emergency SOS shortcut — pressing the side button five times on many models. Worth checking yours today.'),

    c('c10', 'p2', null, sample('Sample · Noor'), 's-noor', 380, 37, 'Completely normal. You did something your body has been bracing for — the tiredness is the bracing letting go.'),
    c('c11', 'p2', 'c10', anon, 's-anon-1', 360, 15, 'That reframing really helps. Thank you.'),
    c('c12', 'p2', null, sample('Sample · Ines'), 's-ines', 300, 19, 'Be very gentle with yourself this week. Early nights, easy meals. It gets lighter.'),

    c('c13', 'p3', null, sample('Sample · Amara'), 's-amara', 1300, 26, 'I said: “I took four years to care for a family member, and I’m now ready and excited to return.” Then I moved on. Most interviewers respect a clear, unapologetic answer.'),
    c('c14', 'p3', 'c13', sample('Sample · Leah'), 's-leah', 1250, 10, 'The “then move on” part is what I’m missing. I keep over-explaining.'),
    c('c15', 'p3', 'c14', sample('Sample · Noor'), 's-noor', 1200, 7, 'Practice it out loud with a friend until it feels boring. That’s when it’s ready.'),

    c('c16', 'p4', null, sample('Sample · Amara'), 's-amara', 20, 11, 'This made me smile. The cardamom bun is the real hero here.'),

    c('c17', 'p5', null, sample('Sample · Ines'), 's-ines', 2700, 44, 'Stay close and stay non-judgemental. The most useful thing my friend did was keep inviting me places, even when I kept saying no.'),
    c('c18', 'p5', 'c17', anon, 's-anon-2', 2650, 18, 'That’s really reassuring. I worry I’m being annoying by asking.'),
    c('c19', 'p5', 'c18', sample('Sample · Ines'), 's-ines', 2600, 13, 'You’re not. Consistent, quiet presence matters more than the perfect words.'),
    c('c20', 'p5', null, sample('Sample · Leah'), 's-leah', 2500, 22, 'The Find Support page has guidance on supporting someone else — it helped me plan what not to say.'),
  ]

  return { posts, comments }
}
