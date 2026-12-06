import type {
  ClientItem,
  DeadlineItem,
  NotificationItem,
  ProjectItem,
  ProjectTeamMember,
  RevenueMonth,
  TaskItem,
} from '../types/dashboard';

export const AGENCY_TEAM_MEMBERS: ProjectTeamMember[] = [
  { id: 'tm-1', name: 'Dhruv Thakor', initials: 'DT', role: 'Founder & Lead Dev' },
  { id: 'tm-2', name: 'Aarav Rao', initials: 'AR', role: 'Full-Stack Dev' },
  { id: 'tm-3', name: 'Sara Khan', initials: 'SK', role: 'UI/UX Designer' },
  { id: 'tm-4', name: 'Meet Patel', initials: 'MP', role: 'QA & Mobile' },
];

export const CLIENT_CONTACT_DEFAULTS: Record<
  string,
  { contactPerson: string; phone: string; email: string }
> = {
  'Saheb Paper Pvt. Ltd.': {
    contactPerson: 'Rudra Patel',
    phone: '+91 98250 41280',
    email: 'rudra@sahebpaper.in',
  },
  'Spice Route (sample)': {
    contactPerson: 'Karan Mehta',
    phone: '+91 98791 22410',
    email: 'karan@spiceroute.in',
  },
  'CarePlus Clinic (sample)': {
    contactPerson: 'Dr. Nidhi Shah',
    phone: '+91 99090 77812',
    email: 'nidhi@careplusclinic.in',
  },
  'Shree Jewellers (sample)': {
    contactPerson: 'Pranav Soni',
    phone: '+91 98242 55190',
    email: 'pranav@shreejewellers.in',
  },
};

export const USER_PROFILE = {
  initials: 'DT',
  name: 'Dhruv Thakor',
  firstName: 'Dhruv',
  role: 'Founder & Developer',
};

export const RECENT_CLIENTS_BADGES = [
  {
    initials: 'SP',
    name: 'Saheb Paper Pvt. Ltd.',
    filterTerm: 'Saheb Paper',
    status: 'Paid',
    dotColor: '#C0FF00',
  },
  {
    initials: 'SR',
    name: 'Spice Route',
    filterTerm: 'Spice Route',
    status: 'Pending',
    dotColor: '#C9CDD3',
  },
  {
    initials: 'CP',
    name: 'CarePlus Clinic',
    filterTerm: 'CarePlus',
    status: 'Advance paid',
    dotColor: '#C0FF00',
  },
  {
    initials: 'SJ',
    name: 'Shree Jewellers',
    filterTerm: 'Shree Jewellers',
    status: 'Overdue',
    dotColor: '#FF5A52',
  },
];

export const INITIAL_PROJECTS: ProjectItem[] = [
  {
    id: 'proj-1',
    name: 'Saheb Paper ERP',
    client: 'Saheb Paper Pvt. Ltd.',
    category: 'ERP',
    projectType: 'ERP / Software',
    progress: 82,
    startDate: '01 Nov 2026',
    deadline: '30 Dec 2026',
    status: 'On track',
    iconType: 'monitor',
    priority: 'High',
    budget: 145000,
    collected: 145000,
    paymentTerms: 'Milestone-based',
    gstEnabled: true,
    clientContact: 'Rudra Patel',
    clientPhone: '+91 98250 41280',
    clientEmail: 'rudra@sahebpaper.in',
    description:
      'Production-grade paper mill ERP covering rewinder conversion, finished stock dispatch, QR label studio, and Android OTA sync.',
    techStack: ['React', 'TypeScript', 'Supabase', 'Capacitor'],
    milestones: [
      { id: 'm1-1', title: 'Rewinder & Reel Conversion module', done: true, dueDate: '12 Nov 2026' },
      { id: 'm1-2', title: 'Finished Stock Dispatch & QR labels', done: true, dueDate: '28 Nov 2026' },
      { id: 'm1-3', title: 'Cloud backup & restore verification', done: true, dueDate: '10 Dec 2026' },
      { id: 'm1-4', title: 'Final factory training & release v1.11', done: false, dueDate: '30 Dec 2026' },
    ],
    team: [
      { id: 'tm-1', name: 'Dhruv Thakor', initials: 'DT', role: 'Founder & Lead Dev' },
      { id: 'tm-2', name: 'Aarav Rao', initials: 'AR', role: 'Full-Stack Dev' },
    ],
  },
  {
    id: 'proj-2',
    name: 'Restaurant Ordering System',
    client: 'Spice Route (sample)',
    category: 'Web',
    progress: 64,
    deadline: '18 Dec',
    status: 'In review',
    iconType: 'globe',
    priority: 'High',
    budget: 68000,
    collected: 34000,
    description:
      'QR table-side menu ordering web app with live kitchen display queue, table splitting, and UPI checkout flow.',
    techStack: ['React', 'Tailwind CSS', 'Node.js', 'PostgreSQL'],
    milestones: [
      { id: 'm2-1', title: 'Digital menu & variant cart', done: true, dueDate: '25 Nov' },
      { id: 'm2-2', title: 'Kitchen order ticket (KOT) live board', done: true, dueDate: '06 Dec' },
      { id: 'm2-3', title: 'Client demo & table flow review', done: false, dueDate: '18 Dec' },
    ],
  },
  {
    id: 'proj-3',
    name: 'Clinic Appointment App',
    client: 'CarePlus Clinic (sample)',
    category: 'App',
    progress: 38,
    deadline: '10 Jan',
    status: 'On track',
    iconType: 'smartphone',
    priority: 'Medium',
    budget: 84000,
    collected: 42000,
    description:
      'Patient booking mobile app with doctor slot scheduling, WhatsApp reminders, and digital prescription archive.',
    techStack: ['React Native', 'TypeScript', 'Firebase'],
    milestones: [
      { id: 'm3-1', title: 'Patient onboarding & OTP auth', done: true, dueDate: '02 Dec' },
      { id: 'm3-2', title: 'Doctor slot calendar & booking engine', done: false, dueDate: '22 Dec' },
      { id: 'm3-3', title: 'Prescription PDF vault & push alerts', done: false, dueDate: '10 Jan' },
    ],
  },
  {
    id: 'proj-4',
    name: 'Skyvance Agency Website',
    client: 'Skyvance (own)',
    category: 'Web',
    progress: 91,
    deadline: '12 Dec',
    status: 'In review',
    iconType: 'globe',
    priority: 'Medium',
    budget: 45000,
    collected: 45000,
    description:
      'High-conversion obsidian & silver agency showcase featuring interactive case studies, pricing estimator, and lead capture.',
    techStack: ['Vite', 'React', 'GSAP', 'Tailwind CSS'],
    milestones: [
      { id: 'm4-1', title: 'Brand identity & hero showcase', done: true, dueDate: '20 Nov' },
      { id: 'm4-2', title: 'Case study pages & motion polish', done: true, dueDate: '04 Dec' },
      { id: 'm4-3', title: 'Lighthouse audit & final review', done: false, dueDate: '12 Dec' },
    ],
  },
  {
    id: 'proj-5',
    name: 'Jewellery Store Website',
    client: 'Shree Jewellers (sample)',
    category: 'Web',
    progress: 22,
    deadline: '08 Dec',
    status: 'Delayed',
    iconType: 'globe',
    priority: 'High',
    budget: 56000,
    collected: 16000,
    description:
      'Luxury storefront with daily live gold/silver rate ticker, bridal catalogue filters, and store appointment booking.',
    techStack: ['Next.js', 'Tailwind CSS', 'Stripe'],
    milestones: [
      { id: 'm5-1', title: 'Catalogue wireframes & rate ticker', done: true, dueDate: '24 Nov' },
      { id: 'm5-2', title: 'Product photography & filter grid', done: false, dueDate: '05 Dec' },
      { id: 'm5-3', title: 'Invoice SV-014 settlement & launch', done: false, dueDate: '08 Dec' },
    ],
  },
];

export const REVENUE_HISTORY: RevenueMonth[] = [
  { month: 'Jul', amount: 112000, barHeightPx: 62 },
  { month: 'Aug', amount: 88000, barHeightPx: 48 },
  { month: 'Sep', amount: 168000, barHeightPx: 92 },
  { month: 'Oct', amount: 128000, barHeightPx: 70 },
  { month: 'Nov', amount: 162000, barHeightPx: 110 },
  { month: 'Dec', amount: 185000, barHeightPx: 100, highlighted: true },
];

export const WEEKLY_DEADLINES: DeadlineItem[] = [
  {
    id: 'dl-1',
    day: '12',
    month: 'Dec',
    title: 'Agency website: final review',
  },
  {
    id: 'dl-2',
    day: '18',
    month: 'Dec',
    title: 'Restaurant system: client demo',
  },
  {
    id: 'dl-3',
    day: '20',
    month: 'Dec',
    title: 'Invoice SV-014: follow up',
  },
];

export const INITIAL_CLIENTS: ClientItem[] = [
  {
    id: 'cli-1',
    initials: 'SP',
    name: 'Saheb Paper Pvt. Ltd.',
    projectsCount: 1,
    paymentStatus: 'Paid',
    avatarBg: 'linear-gradient(145deg, #FFFFFF 0%, #C9CDD3 100%)',
  },
  {
    id: 'cli-2',
    initials: 'SR',
    name: 'Spice Route (sample)',
    projectsCount: 1,
    paymentStatus: 'Pending',
    avatarBg: 'linear-gradient(145deg, #F2F3F5 0%, #A9AFB8 100%)',
  },
  {
    id: 'cli-3',
    initials: 'CP',
    name: 'CarePlus Clinic (sample)',
    projectsCount: 1,
    paymentStatus: 'Advance paid',
    avatarBg: 'linear-gradient(145deg, #E2E5EA 0%, #8C9199 100%)',
  },
  {
    id: 'cli-4',
    initials: 'SJ',
    name: 'Shree Jewellers (sample)',
    projectsCount: 1,
    paymentStatus: 'Overdue',
    avatarBg: 'linear-gradient(145deg, #C9CDD3 0%, #787D85 100%)',
  },
];

export const INITIAL_TASKS: TaskItem[] = [
  {
    id: 'task-1',
    title: 'Update Saheb Paper ERP changelog',
    done: true,
  },
  {
    id: 'task-2',
    title: 'Share design mockups with Spice Route',
    done: false,
  },
  {
    id: 'task-3',
    title: 'Send invoice reminder to Shree Jewellers',
    done: false,
  },
  {
    id: 'task-4',
    title: 'Prepare weekly project report',
    done: false,
  },
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'not-1',
    title: 'Invoice SV-014 overdue',
    subtitle: 'Shree Jewellers payment pending follow-up',
    time: '1h ago',
    unread: true,
  },
  {
    id: 'not-2',
    title: 'Skyvance Agency Website at 91%',
    subtitle: 'Final review scheduled for 12 Dec',
    time: '3h ago',
    unread: true,
  },
  {
    id: 'not-3',
    title: 'Saheb Paper Pvt. Ltd. invoice paid',
    subtitle: 'Milestone payment settled on schedule',
    time: 'Yesterday',
    unread: false,
  },
];
