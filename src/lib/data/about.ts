/* ======================================================================
 * /about page — The Agency (additive, per about.md)
 * ====================================================================== */

export const MISSION_STATS = 'EST. 2023 · 11 BUREAUS · 6 LANGUAGES · 58 COUNTRIES'

export const NEWSROOM_STATS = [
  { value: 240, suffix: '', decimals: 0, label: 'journalists worldwide' },
  { value: 1400, suffix: '+', decimals: 0, label: 'stories filed weekly' },
  { value: 99.4, suffix: '%', decimals: 1, label: 'accuracy rating in independent audit' },
]

export interface StandardItem {
  id: string
  title: string
  body: string
  /** Show the DISCLOSED AI USE sample chip (AI-in-our-newsroom panel). */
  aiSample?: boolean
}

export const STANDARDS: StandardItem[] = [
  {
    id: 'accuracy',
    title: 'Accuracy first',
    body: 'Two-source rule for all claims of capability. Benchmark results are reproduced or independently verified before publication wherever possible, and every number in an AYS story carries a named source and a timestamp.',
  },
  {
    id: 'impartiality',
    title: 'Impartiality',
    body: 'AYS holds no equity in any company we cover. Staff may not hold individual positions in AI companies, and all outside income is declared to the standards editor and logged in a public register.',
  },
  {
    id: 'sourcing',
    title: 'Sourcing & anonymity',
    body: 'Anonymous sources require editor sign-off, a documented justification, and corroboration. We tell readers why anonymity was granted and what we did to verify the claim independently.',
  },
  {
    id: 'ai-newsroom',
    title: 'AI in our newsroom',
    body: 'Every story is reported and written by journalists. We disclose any machine assistance — transcription, translation, data processing — in a tag on the story. No exceptions.',
    aiSample: true,
  },
  {
    id: 'corrections',
    title: 'Corrections',
    body: 'Errors are corrected prominently, timestamped, and logged publicly. Our corrections log is permanent, and material corrections are flagged to subscribers who read the original story.',
  },
]

export interface Bureau {
  city: string
  focus: string
  chief: string
  lon: number
  lat: number
  hq?: boolean
}

export const BUREAU_LIST: Bureau[] = [
  { city: 'London', focus: 'Global HQ', chief: 'Maria Okafor', lon: -0.13, lat: 51.5, hq: true },
  { city: 'Washington', focus: 'US policy & regulation', chief: 'Daniel Reyes', lon: -77.04, lat: 38.9 },
  { city: 'New York', focus: 'Markets & industry', chief: 'Sarah Lindqvist', lon: -74.01, lat: 40.71 },
  { city: 'San Francisco', focus: 'Frontier labs', chief: 'Nadia Rahman', lon: -122.42, lat: 37.77 },
  { city: 'São Paulo', focus: 'Latin America', chief: 'Tomás Ferreira', lon: -46.63, lat: -23.55 },
  { city: 'Brussels', focus: 'EU institutions', chief: 'Elise Moreau', lon: 4.35, lat: 50.85 },
  { city: 'Geneva', focus: 'Governance & multilaterals', chief: 'Jonas Weber', lon: 6.14, lat: 46.2 },
  { city: 'Berlin', focus: 'European industry', chief: 'Katrin Vogel', lon: 13.4, lat: 52.52 },
  { city: 'Nairobi', focus: 'Africa & compute access', chief: 'Wanjiru Mwangi', lon: 36.82, lat: -1.29 },
  { city: 'Dubai', focus: 'Gulf capital & infrastructure', chief: 'Omar Haddad', lon: 55.27, lat: 25.2 },
  { city: 'Singapore', focus: 'Asia-Pacific markets', chief: 'Grace Tan', lon: 103.82, lat: 1.35 },
  { city: 'Tokyo', focus: 'Robotics & hardware', chief: 'Kenji Sato', lon: 139.69, lat: 35.69 },
]

export interface Leader {
  name: string
  title: string
  mandate: string
  portrait: string
  slug: string
  bio: string[]
}

export const LEADERSHIP: Leader[] = [
  {
    name: 'Maria Okafor',
    title: 'Editor-in-Chief',
    mandate: 'Final word on everything AYS publishes.',
    portrait: '/leader-1.png',
    slug: 'maria-okafor',
    bio: [
      'Maria Okafor founded AYS in 2023 after fifteen years on international wires, most recently as deputy world editor of a global news agency. She has led coverage of three technology platform shifts — mobile, cloud and now machine intelligence.',
      'She established the AYS two-source rule for capability claims and the public corrections log, and chairs the weekly standards meeting that every desk editor attends.',
      'Her conviction is simple: the industry building the most consequential technology of the century deserves a wire service that reads its papers, checks its numbers and shows its working.',
    ],
  },
  {
    name: 'James Whitfield',
    title: 'Executive Editor, Standards',
    mandate: 'Owns the Editorial Code, sourcing and corrections.',
    portrait: '/leader-2.png',
    slug: 'james-whitfield',
    bio: [
      'James Whitfield spent three decades in newspaper and wire standards roles before joining AYS at launch. He wrote the first draft of the AYS Editorial Code and updates it quarterly as the coverage terrain shifts.',
      'He adjudicates every anonymity request above desk level, reviews the corrections log each week, and runs the newsroom’s verification training for new correspondents.',
      'Before journalism he trained as a solicitor — colleagues say it shows in the footnotes.',
    ],
  },
  {
    name: 'Dr. Priya Raman',
    title: 'Head of AI Verification',
    mandate: 'Leads AYS Verify and evaluation auditing.',
    portrait: '/leader-3.png',
    slug: 'priya-raman',
    bio: [
      'Dr. Priya Raman joined AYS from a machine-learning research lab, where she worked on evaluation methodology. At AYS she built the verification desk that debunked its first viral hoax in 41 minutes.',
      'Her team re-runs benchmark claims, audits evaluation contamination and maintains the methodology behind the AYS AI Index and the frontier-model leaderboard.',
      'She publishes the desk’s methods openly, on the principle that a verifier that cannot be checked is just another claimant.',
    ],
  },
  {
    name: 'Lucas Meyer',
    title: 'Global Head of Video',
    mandate: 'Runs AYS TV and documentary output.',
    portrait: '/leader-4.png',
    slug: 'lucas-meyer',
    bio: [
      'Lucas Meyer launched AYS TV in 2024 after a decade producing international broadcast documentaries. He oversees the live channel, the Frontline and Decode strands, and AYS’s audio briefings.',
      'His rule for the screen is the same as the wire’s: documentary footage only, on-screen sourcing for every claim, and no dramatized reconstructions of events AYS did not witness.',
      'Under his lead AYS TV has broadcast from eleven countries and three continents’ worth of data centers.',
    ],
  },
]

export interface Milestone {
  date: string
  title: string
  body: string
  image?: string
}

export const TIMELINE: Milestone[] = [
  {
    date: '2023 · FEB',
    title: 'AYS founded in a two-desk London office by three wire veterans',
    body: 'A shared conviction that AI coverage needed wire-service discipline: timestamps, datelines, corrections and no hype.',
    image: '/history-launch.jpg',
  },
  {
    date: '2023 · SEP',
    title: 'The Wire launches: 24/7 AI coverage begins',
    body: 'Round-the-clock filing from London, San Francisco and Singapore — the first always-on wire dedicated to machine intelligence.',
  },
  {
    date: '2024 · APR',
    title: 'AYS Verify debuts; first viral hoax debunked in 41 minutes',
    body: 'The verification desk opens with a public methodology and a promise: every check shows its working.',
  },
  {
    date: '2024 · NOV',
    title: 'Eleventh bureau opens in Nairobi',
    body: 'Coverage of compute access, talent and policy across Africa becomes a standing desk, not a parachute assignment.',
  },
  {
    date: '2025 · JUN',
    title: 'AYS AI Index launches — the first benchmark of the intelligence economy',
    body: 'One hundred companies, four sub-indices and a public methodology, updated every Friday at 18:00 GMT.',
  },
]

export const CORRECTION_SAMPLE = {
  date: '09 DEC 2025',
  text: 'An earlier version of “GPU spot prices jump” misstated the week-on-week move as 3.4%; the correct figure was 3.1%.',
}

export const TRUST_LINKS = {
  verifyTo: '/article/robot-referee-fact-check',
  correctionsTo: '/topics/corrections',
  careersTo: '/topics/careers',
}
