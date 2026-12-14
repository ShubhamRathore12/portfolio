export const RESUME_URL = `${import.meta.env.BASE_URL}Shubham_Kumar_Resume.pdf`
export const RESUME_FILENAME = 'Shubham_Kumar_Frontend_Lead_Resume.pdf'

export const profile = {
  name: 'Shubham Kumar',
  role: 'Frontend Lead',
  stack: 'React · Next.js · React Native · TypeScript',
  location: 'New Delhi, India',
  email: 'shubham.kumar852@gmail.com',
  linkedin: 'https://linkedin.com/in/shubham-682253128',
  github: 'https://github.com/shubham-kumar',
  summary:
    'Frontend leader with 7+ years building with React, Next.js, TypeScript and React Native. I lead frontend development of the web trading platforms for two brands, SMC and STX, at SMC Global Securities. I own UI strategy, component architecture and frontend standards across both, mentor engineers through code reviews, and build fast, accessible design systems with Product, Design and Engineering.',
}

export const metrics = [
  { value: 1.8, decimals: 1, suffix: 's', label: 'LCP, down from 4.5s' },
  { value: 95, suffix: '+', label: 'Lighthouse score' },
  { value: 10, suffix: 'K+', label: 'live symbols streamed' },
  { value: 5, prefix: '$', suffix: 'M+', label: 'payments through my dashboard' },
  { value: 60, suffix: '%', label: 'faster eKYC onboarding' },
  { value: 5, suffix: 'K+', label: 'npm downloads' },
]

export const competencies = [
  'UI Strategy',
  'Frontend Leadership',
  'Team Mentoring & Growth',
  'Design Systems',
  'Component Architecture',
  'Frontend Standards & Code Reviews',
  'Frontend Performance',
  'Core Web Vitals',
  'Accessibility (WCAG)',
  'Cross-Functional Collaboration',
]

export const skills = [
  {
    key: 'frontend',
    label: 'Frontend',
    items: ['React.js', 'Next.js (SSR, SSG)', 'TypeScript', 'JavaScript (ES6+)', 'HTML5', 'CSS3', 'Remix', 'SvelteKit'],
  },
  {
    key: 'mobile',
    label: 'Mobile',
    items: ['React Native', 'Cross-platform iOS & Android', 'Shared web + mobile components'],
  },
  {
    key: 'design',
    label: 'Design Systems',
    items: ['Component libraries', 'Design tokens', 'Tailwind CSS', 'shadcn/ui', 'Radix UI', 'Material-UI', 'Monorepo architecture'],
  },
  {
    key: 'state',
    label: 'State & Data',
    items: ['Redux Toolkit', 'Zustand', 'TanStack Query', 'REST APIs', 'WebSocket APIs'],
  },
  {
    key: 'perf',
    label: 'Performance',
    items: ['Core Web Vitals (LCP, CLS, INP)', 'Lighthouse', 'Code splitting', 'Lazy loading', 'Bundle analysis', 'React memoization'],
  },
  {
    key: 'realtime',
    label: 'Real-Time & Charts',
    items: ['WebSocket', 'SSE', 'TradingView (custom indicators)', 'D3.js', 'ECharts'],
  },
  {
    key: 'quality',
    label: 'Quality & Delivery',
    items: ['Jest', 'React Testing Library', 'Playwright', 'WCAG AA/AAA', 'GitHub Actions (CI/CD)', 'Docker', 'Git'],
  },
  {
    key: 'backend',
    label: 'Backend Collab',
    items: ['Node.js', 'API contract design', 'PostgreSQL', 'MongoDB'],
  },
]

export const experience = [
  {
    role: 'Senior Frontend Engineer',
    company: 'SMC Global Securities Limited',
    place: 'New Delhi',
    period: '2021 – Present',
    file: 'log_2021_smc_global.txt',
    status: 'ACTIVE',
    tag: 'Main mission',
    objectives: [
      'Lead frontend development of the web trading platforms for two brands, SMC and STX: own UI strategy, frontend architecture and release planning, and lead the engineers building them.',
      'Set frontend standards across teams through code reviews, shared component patterns and a monorepo; mentored engineers on performance, testing (95%+ coverage) and accessibility.',
      'Built reusable component systems with Tailwind CSS, Radix UI and Material-UI so both platforms share consistent, accessible UI (WCAG AA+).',
      'Won a hackathon award leading an 8-member team that took the TradingView charting library from integration to live production in one week.',
      'Raised Lighthouse to 95+ and cut LCP from 4.5s to 1.8s by shrinking the bundle 40% with code splitting, lazy loading and tuned React rendering.',
      'Built a real-time market dashboard covering 10K+ symbols with D3.js charts, watchlists and buy/sell signals: sub-100ms over WebSocket, with rolling buffers keeping memory flat.',
      'Built custom technical indicators on trading charts with the TradingView custom studies API, calculated from live WebSocket data.',
      'Architected a payment dashboard for 200+ partners processing $5M+ with React, Redux and TanStack Query: 5x faster than the legacy system.',
      'Redesigned the eKYC account-opening flow as a multi-step form, cutting onboarding 60% (45 to 18 minutes) and manual verification by 70%.',
    ],
  },
  {
    role: 'Frontend & Automation Engineer',
    company: 'ProSafe Automation',
    place: 'New Delhi',
    period: '2019 – 2021',
    file: 'log_2019_prosafe.txt',
    status: 'ARCHIVED',
    tag: 'Origin story',
    objectives: [
      'Built workflow automation interfaces for business process orchestration, using state machines and workflow visualization to model multi-step processes.',
    ],
  },
]

export const projects = [
  {
    title: 'Trading App',
    file: 'trading_app.rn',
    stack: ['React Native', 'TypeScript', 'WebSocket'],
    text: 'A personal cross-platform mobile trading app with live market data over WebSocket, watchlists and interactive price charts.',
    accent: '#ff2d95',
  },
  {
    title: 'IoT App',
    file: 'iot_app.rn',
    stack: ['React Native', 'TypeScript', 'Real-time'],
    text: 'A personal cross-platform app to monitor and control connected devices, with real-time device status updates.',
    accent: '#00e5ff',
  },
  {
    title: 'Accessibility Component Library',
    file: 'a11y_lib.npm',
    stack: ['React', 'WCAG AAA', 'Web Speech API', 'LLM'],
    text: 'An open-source React library with 5k+ npm downloads: WCAG AAA compliant, 10+ languages, voice input through the Web Speech API and LLM-based translation.',
    accent: '#ffb347',
  },
]

export const education = { degree: 'B.Tech', period: '2017 – 2021' }
