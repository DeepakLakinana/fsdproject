export const navItems = [
  { href: '/', label: 'Home' },
  { href: '/community', label: 'Community' },
  { href: '/support', label: 'Find Support' },
  { href: '/resources', label: 'Resources' },
  { href: '/about', label: 'About' },
] as const

export const QUICK_EXIT_URL = 'https://www.google.com/search?q=weather'

export const sampleCircles = [
  { name: 'Late commutes', note: 'Sharing routes, check-ins and small rituals for getting home.' },
  { name: 'New to the city', note: 'Finding footing, neighbourhoods and people in an unfamiliar place.' },
  { name: 'Starting over', note: 'A gentle space for rebuilding routines, confidence and plans.' },
  { name: 'Work & boundaries', note: 'Talking through difficult workplaces and how to name what happened.' },
  { name: 'Parents & carers', note: 'Holding space for those looking after others while caring for themselves.' },
]

export const supportPathways = [
  {
    title: 'I need help right now',
    body: 'If you are in immediate danger, contact your local emergency number. SAHARA is not an emergency service.',
  },
  {
    title: 'I want to talk to someone',
    body: 'A directory of helplines and listening services, organised by region and type of support. (Directory in development.)',
  },
  {
    title: 'I’m making a safety plan',
    body: 'Step-by-step guides to thinking through routes, contacts, documents and the moments that feel most uncertain.',
  },
  {
    title: 'I’m supporting someone else',
    body: 'How to listen without judgement, what to say, and how to look after yourself while you show up for a friend.',
  },
]

export const sampleResources = [
  { category: 'Guide', title: 'Building a personal safety plan, one small step at a time', length: '8 min read' },
  { category: 'Essay', title: 'On trusting your instincts, and learning to hear them again', length: '6 min read' },
  { category: 'Checklist', title: 'What to keep close: documents, numbers and a go-bag', length: '4 min read' },
  { category: 'Guide', title: 'Digital safety: privacy settings worth revisiting this week', length: '10 min read' },
  { category: 'Conversation', title: 'How to talk to a friend who might be in a difficult situation', length: '7 min read' },
]
