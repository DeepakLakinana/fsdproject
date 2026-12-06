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
    body: 'If you are in immediate danger, contact your local emergency number. ASTRAE is not an emergency service.',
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

export type EmergencyHelpline = {
  name: string
  number: string
  telHref: string
  category: 'Immediate Police & Rescue' | 'Women & Legal Safety' | 'Cyber Safety' | 'Crisis & Mental Health'
  availability: string
  description: string
  portalUrl?: string
  portalLabel?: string
}

export const emergencyHelplines: EmergencyHelpline[] = [
  {
    name: 'Emergency Response Support System (ERSS)',
    number: '112',
    telHref: 'tel:112',
    category: 'Immediate Police & Rescue',
    availability: '24/7 · Pan-India',
    description:
      'Single national emergency number connecting directly to Police, Ambulance, and Fire services for urgent physical danger.',
  },
  {
    name: 'Women Helpline (Ministry of Women & Child Dev.)',
    number: '181',
    telHref: 'tel:181',
    category: 'Women & Legal Safety',
    availability: '24/7 · Toll-Free',
    description:
      'Immediate support, rescue coordination, shelter referral, and assistance for women facing violence, stalking, or distress.',
  },
  {
    name: 'Women’s Police Helpline',
    number: '1091',
    telHref: 'tel:1091',
    category: 'Immediate Police & Rescue',
    availability: '24/7 · Direct Police',
    description:
      'Dedicated police emergency desk for harassment, unsafe commutes, stalking, and domestic threats.',
  },
  {
    name: 'National Commission for Women (NCW)',
    number: '7827170170',
    telHref: 'tel:7827170170',
    category: 'Women & Legal Safety',
    availability: '24/7 · Legal & Crisis',
    description:
      '24/7 helpline and online complaint filing for domestic violence, workplace harassment, and legal aid across India.',
    portalUrl: 'https://ncw.nic.in/',
    portalLabel: 'NCW Portal',
  },
  {
    name: 'National Cyber Crime Helpline',
    number: '1930',
    telHref: 'tel:1930',
    category: 'Cyber Safety',
    availability: '24/7 · Online Abuse',
    description:
      'Report online harassment, cyberstalking, blackmail, non-consensual image sharing, or financial fraud immediately.',
    portalUrl: 'https://cybercrime.gov.in/',
    portalLabel: 'Report Online',
  },
  {
    name: 'Tele-MANAS (Govt. of India Mental Health)',
    number: '14416',
    telHref: 'tel:14416',
    category: 'Crisis & Mental Health',
    availability: '24/7 · Toll-Free',
    description:
      'Free, multi-lingual psychological crisis counselling and trauma support (also reachable at 1800-891-4416).',
    portalUrl: 'https://telemanas.mohfw.gov.in/',
    portalLabel: 'Tele-MANAS',
  },
  {
    name: 'Vandrevala Foundation Crisis Helpline',
    number: '+91 9999 666 555',
    telHref: 'tel:+919999666555',
    category: 'Crisis & Mental Health',
    availability: '24/7 · Call & WhatsApp',
    description:
      'Free, confidential emotional support and crisis intervention by trained mental health counsellors.',
    portalUrl: 'https://www.vandrevalafoundation.com/',
    portalLabel: 'Website',
  },
  {
    name: 'iCall Psychosocial Helpline (TISS)',
    number: '9152987821',
    telHref: 'tel:9152987821',
    category: 'Crisis & Mental Health',
    availability: 'Mon–Sat · 8 AM–10 PM',
    description:
      'Confidential, non-judgmental counselling for emotional distress, relationship abuse, and safety guidance.',
    portalUrl: 'https://icallhelpline.org/',
    portalLabel: 'iCall Portal',
  },
]

export const immediateSafetySteps = [
  {
    title: 'Move toward light and people',
    body: 'If you feel followed or unsafe outside, step into an open shop, hospital, pharmacy, metro/police booth, or busy street.',
  },
  {
    title: 'Call 112 or 181 right away',
    body: 'Dial 112 for immediate police dispatch or 181 for 24/7 women’s crisis support. Keep your phone off silent if waiting for a callback.',
  },
  {
    title: 'Share your live location',
    body: 'Send your live location to a trusted friend or family member via WhatsApp or Maps, and send a short check-in message.',
  },
  {
    title: 'Keep evidence & protect your privacy',
    body: 'Save screenshots of threatening messages, call logs, or vehicle numbers safely. Use the Quick Exit button at the top right if someone is nearby.',
  },
]
