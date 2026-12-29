/**
 * LOCAL DEMO MODE STORE
 * --------------------------------------------------------------------
 * Used ONLY when Firebase environment variables (.env) are not set yet.
 * Keeps demo data completely separate from production Firebase code.
 * Never stores raw passwords.
 */

const STORAGE_KEY = 'projecthub_demo_db_v1'
const SESSION_KEY = 'projecthub_demo_session_uid'

function makeCoverSvg(bg1, bg2, accent, label, subtitle) {
  const safeLabel = label.replace(/&/g, '&amp;').replace(/</g, '&lt;')
  const safeSub = subtitle.replace(/&/g, '&amp;').replace(/</g, '&lt;')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg1}"/>
        <stop offset="100%" stop-color="${bg2}"/>
      </linearGradient>
    </defs>
    <rect width="800" height="500" fill="url(#g)"/>
    <circle cx="680" cy="110" r="130" fill="${accent}" fill-opacity="0.16"/>
    <circle cx="120" cy="420" r="150" fill="${accent}" fill-opacity="0.12"/>
    <rect x="64" y="64" width="672" height="372" rx="22" fill="#FFFFFF" fill-opacity="0.92" stroke="#E2E8F0" stroke-width="2"/>
    <rect x="108" y="130" width="96" height="10" rx="5" fill="${accent}"/>
    <text x="108" y="218" font-family="Inter, Arial, sans-serif" font-size="40" font-weight="800" fill="#0F172A">${safeLabel}</text>
    <text x="108" y="268" font-family="Inter, Arial, sans-serif" font-size="22" font-weight="500" fill="#64748B">${safeSub}</text>
    <rect x="108" y="330" width="180" height="40" rx="20" fill="${accent}" fill-opacity="0.12"/>
    <text x="136" y="356" font-family="Inter, Arial, sans-serif" font-size="16" font-weight="700" fill="${accent}">Sample Demo Project</text>
  </svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

function daysAgoIso(days) {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString()
}

export async function hashPassword(password) {
  if (window.crypto?.subtle) {
    const encoded = new TextEncoder().encode(`projecthub_salt_v1:${password}`)
    const buffer = await window.crypto.subtle.digest('SHA-256', encoded)
    return Array.from(new Uint8Array(buffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
  }
  return btoa(`projecthub_fallback:${password}`)
}

function buildSeedData() {
  return {
    users: [
      {
        uid: 'demo-aarav',
        displayName: 'Aarav Nair',
        email: 'aarav.demo@projecthub.local',
        college: 'National Institute of Technology',
        course: 'B.Tech Computer Science',
        bio: 'Final-year student exploring practical web apps and accessible tools for campus life.',
        skills: ['React', 'JavaScript', 'Firebase', 'UI/UX Design'],
        interests: ['EdTech', 'Open Source', 'Accessibility'],
        photoURL: '',
        githubUrl: 'https://github.com',
        linkedinUrl: 'https://linkedin.com',
        portfolioUrl: '',
        isDemo: true,
        createdAt: daysAgoIso(45),
      },
      {
        uid: 'demo-meera',
        displayName: 'Meera Kulkarni',
        email: 'meera.demo@projecthub.local',
        college: 'School of Planning & Design',
        course: 'B.Des Interaction Design',
        bio: 'Product and graphic designer focused on research-backed design systems and visual storytelling.',
        skills: ['Figma', 'UI/UX Design', 'Branding', 'Adobe Illustrator'],
        interests: ['Sustainability', 'Design Systems', 'HealthTech'],
        photoURL: '',
        githubUrl: '',
        linkedinUrl: 'https://linkedin.com',
        portfolioUrl: 'https://example.com',
        isDemo: true,
        createdAt: daysAgoIso(38),
      },
      {
        uid: 'demo-rohan',
        displayName: 'Rohan Verma',
        email: 'rohan.demo@projecthub.local',
        college: 'State Engineering College',
        course: 'B.E. Electronics & Communication',
        bio: 'Hardware tinkerer building low-cost IoT sensors and student robotics kits.',
        skills: ['Arduino', 'ESP32', 'Python', 'CAD / 3D Modeling', 'Robotics'],
        interests: ['Smart Agriculture', 'Embedded Systems', 'Clean Energy'],
        photoURL: '',
        githubUrl: 'https://github.com',
        linkedinUrl: '',
        portfolioUrl: '',
        isDemo: true,
        createdAt: daysAgoIso(30),
      },
    ],
    // Demo credential hashes are intentionally omitted for seeded accounts so they are view-only showcase profiles.
    authCredentials: {},
    projects: [
      {
        id: 'demo-proj-1',
        title: 'Campus Study Space Finder',
        shortDescription:
          'A responsive web app that helps students discover quiet study rooms, power outlets, and Wi-Fi strength across campus.',
        fullDescription:
          'Campus Study Space Finder maps libraries, reading rooms, and open lounges with student-contributed tags like noise level, charging points, and opening hours. Built to solve the exam-week problem of wandering between buildings looking for a seat.',
        problemStatement:
          'During midterms and finals, students spend too much time searching across different campus blocks for quiet spaces with plug points.',
        proposedSolution:
          'A lightweight searchable directory where students can filter rooms by noise level, seating capacity, and availability, and update room status.',
        category: 'Web Development',
        technologies: ['React', 'JavaScript', 'CSS', 'Firebase'],
        status: 'completed',
        coverImage: makeCoverSvg('#EFF6FF', '#DBEAFE', '#2563EB', 'Campus Study Finder', 'Quiet rooms, outlets & hours'),
        githubUrl: 'https://github.com',
        liveDemoUrl: 'https://example.com',
        ownerId: 'demo-aarav',
        ownerName: 'Aarav Nair',
        ownerPhoto: '',
        featured: true,
        isDemo: true,
        createdAt: daysAgoIso(18),
        updatedAt: daysAgoIso(12),
      },
      {
        id: 'demo-proj-2',
        title: 'MindfulMed Redesign Case Study',
        shortDescription:
          'A complete UI/UX redesign making a student mental-wellness mobile app calmer, simpler, and easier to navigate.',
        fullDescription:
          'Through interviews with 18 university students, this design project simplified a cluttered wellness app into a clear 3-tab experience focusing on daily check-ins, breathing exercises, and campus counselor booking.',
        problemStatement:
          'Existing wellness apps often overwhelm stressed students with dense dashboards, streaks, and paid pop-ups.',
        proposedSolution:
          'A calm, accessible interface using generous whitespace, high-contrast typography, and gentle guided flows tested in Figma prototypes.',
        category: 'UI/UX Design',
        technologies: ['Figma', 'User Research', 'Prototyping', 'Accessibility'],
        status: 'completed',
        coverImage: makeCoverSvg('#FDF2F8', '#FCE7F3', '#BE185D', 'MindfulMed UX Study', 'Research-backed wellness redesign'),
        githubUrl: '',
        liveDemoUrl: 'https://example.com',
        ownerId: 'demo-meera',
        ownerName: 'Meera Kulkarni',
        ownerPhoto: '',
        featured: true,
        isDemo: true,
        createdAt: daysAgoIso(14),
        updatedAt: daysAgoIso(10),
      },
      {
        id: 'demo-proj-3',
        title: 'Smart Irrigation Node (ESP32)',
        shortDescription:
          'Low-cost soil moisture and temperature monitor that alerts small growers before crops become under-watered.',
        fullDescription:
          'Using an ESP32 microcontroller, capacitive soil sensors, and a weather-resistant 3D-printed enclosure, this hardware project logs moisture readings and triggers threshold alerts to reduce water waste.',
        problemStatement:
          'Fixed-timer watering wastes water on humid days and leaves plants dry during sudden heat spikes.',
        proposedSolution:
          'Solar-assisted sensor nodes measuring real-time soil moisture to guide watering schedules accurately.',
        category: 'IoT & Hardware',
        technologies: ['ESP32', 'Arduino', 'CAD / 3D Modeling', 'Python'],
        status: 'prototype',
        coverImage: makeCoverSvg('#ECFDF5', '#D1FAE5', '#047857', 'Smart Irrigation Node', 'Solar ESP32 moisture monitor'),
        githubUrl: 'https://github.com',
        liveDemoUrl: '',
        ownerId: 'demo-rohan',
        ownerName: 'Rohan Verma',
        ownerPhoto: '',
        featured: true,
        isDemo: true,
        createdAt: daysAgoIso(9),
        updatedAt: daysAgoIso(7),
      },
      {
        id: 'demo-proj-4',
        title: 'Plant Disease Leaf Classifier',
        shortDescription:
          'An introductory machine learning model trained on open leaf datasets to identify common fungal infections early.',
        fullDescription:
          'Built as a semester AI project, this image classifier helps students learn transfer learning using MobileNet on publicly available agricultural leaf datasets, wrapped in a simple web preview.',
        problemStatement:
          'Early plant disease symptoms are easy to miss without expert inspection.',
        proposedSolution:
          'A compact vision model capable of classifying visible leaf conditions and presenting confidence scores with next-step reading links.',
        category: 'AI & Machine Learning',
        technologies: ['Python', 'Machine Learning', 'Data Analysis'],
        status: 'in-progress',
        coverImage: makeCoverSvg('#F5F3FF', '#EDE9FE', '#7C3AED', 'Leaf Disease AI', 'Transfer learning vision prototype'),
        githubUrl: 'https://github.com',
        liveDemoUrl: '',
        ownerId: 'demo-aarav',
        ownerName: 'Aarav Nair',
        ownerPhoto: '',
        featured: false,
        isDemo: true,
        createdAt: daysAgoIso(6),
        updatedAt: daysAgoIso(4),
      },
      {
        id: 'demo-proj-5',
        title: 'Zero-Waste Campus Visual Identity',
        shortDescription:
          'Brand kit, recycling signage, and illustrated poster series encouraging waste sorting across university hostels.',
        fullDescription:
          'A creative design campaign created for a campus sustainability drive. Includes color-coded bin iconography, readable hostel posters, social media templates, and a reusable brand guideline sheet.',
        problemStatement:
          'Students frequently toss items into the wrong bins because campus signage is inconsistent and hard to read at a glance.',
        proposedSolution:
          'Clear illustrated icons paired with bold, consistent color coding designed to work in both print and digital formats.',
        category: 'Graphic & Creative Design',
        technologies: ['Adobe Illustrator', 'Branding', 'Figma'],
        status: 'completed',
        coverImage: makeCoverSvg('#FFF7ED', '#FFEDD5', '#C2410C', 'Zero-Waste Identity', 'Campus recycling brand kit & posters'),
        githubUrl: '',
        liveDemoUrl: 'https://example.com',
        ownerId: 'demo-meera',
        ownerName: 'Meera Kulkarni',
        ownerPhoto: '',
        featured: false,
        isDemo: true,
        createdAt: daysAgoIso(4),
        updatedAt: daysAgoIso(3),
      },
      {
        id: 'demo-proj-6',
        title: 'Microplastic Water Filter Review',
        shortDescription:
          'Structured academic literature review comparing affordable filtration materials for student lab testing.',
        fullDescription:
          'Synthesizes findings from peer-reviewed environmental engineering papers to compare sand, biochar, and membrane filters on cost, flow rate, and maintenance needs.',
        problemStatement:
          'Small campus labs lack a consolidated comparison of low-cost filtration materials before starting physical prototypes.',
        proposedSolution:
          'An organized research brief and comparison matrix outlining tradeoffs, test protocols, and open citations.',
        category: 'Research & Academic',
        technologies: ['Academic Writing', 'Data Analysis'],
        status: 'in-progress',
        coverImage: makeCoverSvg('#F8FAFC', '#E2E8F0', '#334155', 'Water Filter Research', 'Comparative literature review'),
        githubUrl: '',
        liveDemoUrl: '',
        ownerId: 'demo-rohan',
        ownerName: 'Rohan Verma',
        ownerPhoto: '',
        featured: false,
        isDemo: true,
        createdAt: daysAgoIso(2),
        updatedAt: daysAgoIso(2),
      },
    ],
    bookmarks: [],
    collaborationPosts: [
      {
        id: 'demo-collab-1',
        title: 'Building a Student Note-Sharing App',
        description:
          'Looking for a UI/UX designer and a Flutter developer to collaborate on a clean mobile app where students share verified lecture summaries and past paper walkthroughs.',
        category: 'App Development',
        requiredSkills: ['Flutter', 'UI/UX Design', 'Figma', 'Firebase'],
        teamSize: 2,
        additionalInfo: 'Flexible weekend collaboration, great for semester portfolios.',
        status: 'open',
        ownerId: 'demo-aarav',
        ownerName: 'Aarav Nair',
        ownerPhoto: '',
        isDemo: true,
        createdAt: daysAgoIso(5),
      },
      {
        id: 'demo-collab-2',
        title: 'Solar-Powered Air Quality Sensor Kit',
        description:
          'We have a working prototype circuit and need help designing a weatherproof 3D enclosure and a simple dashboard to visualize readings on campus.',
        category: 'Electronics & Robotics',
        requiredSkills: ['CAD / 3D Modeling', 'React', 'Data Analysis'],
        teamSize: 2,
        additionalInfo: 'Hardware components are already assembled for testing.',
        status: 'open',
        ownerId: 'demo-rohan',
        ownerName: 'Rohan Verma',
        ownerPhoto: '',
        isDemo: true,
        createdAt: daysAgoIso(3),
      },
      {
        id: 'demo-collab-3',
        title: 'Interactive History Zine & Web Experience',
        description:
          'Combining illustration, storytelling, and lightweight web animation to publish an interactive digital zine about local architectural heritage.',
        category: 'Graphic & Creative Design',
        requiredSkills: ['Branding', 'HTML & CSS', 'JavaScript', 'Academic Writing'],
        teamSize: 3,
        additionalInfo: 'Open to students from literature, architecture, design, or CS.',
        status: 'open',
        ownerId: 'demo-meera',
        ownerName: 'Meera Kulkarni',
        ownerPhoto: '',
        isDemo: true,
        createdAt: daysAgoIso(1),
      },
    ],
    collaborationRequests: [],
    notifications: [],
    feedback: [],
  }
}

export function readDemoDb() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      const seed = buildSeedData()
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(seed))
      } catch {
        // Ignore storage write errors on seed read (e.g., strict private mode)
      }
      return seed
    }
    return JSON.parse(raw)
  } catch {
    return buildSeedData()
  }
}

export function writeDemoDb(db) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db))
  } catch (error) {
    if (error?.name === 'QuotaExceededError' || error?.code === 22) {
      throw new Error(
        'Local Demo Mode storage is full. Try removing old demo projects or using a smaller image (under 400 KB).'
      )
    }
    throw new Error(
      'Could not save data in browser storage. Please check that cookies/storage are enabled and try again.'
    )
  }
}

export function getDemoSessionUid() {
  try {
    return localStorage.getItem(SESSION_KEY)
  } catch {
    return null
  }
}

export function setDemoSessionUid(uid) {
  try {
    if (uid) {
      localStorage.setItem(SESSION_KEY, uid)
    } else {
      localStorage.removeItem(SESSION_KEY)
    }
  } catch {
    // Ignore session persistence errors in restricted browsing modes
  }
}

export function generateDemoId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}
