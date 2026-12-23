// skills, education and experience. every skill group links to the projects that use it.
import type { Course, EducationEntry, ExperienceArea, Job, ProcessStep, SkillGroup } from '@/types/content';

// web projects with hand-written css, used below so the lists stay short
const plainCssWeb = ['wavemusic', 'hazstore', 'hazcast', 'hazfocus'];
const allWeb = ['streamix', ...plainCssWeb];

/**
 * skills grouped the way i work. core groups are front end, my main focus.
 * a skill only links to a project when that project's code really uses it.
 */
export const skillGroups: SkillGroup[] = [
  {
    id: 'core',
    label: 'Core front end',
    tier: 'core',
    note: 'The languages every interface I build starts from.',
    items: [
      { name: 'HTML5', projects: plainCssWeb, here: true },
      { name: 'CSS3', projects: plainCssWeb, here: true },
      { name: 'JavaScript', projects: ['wavemusic', 'hazcast', 'hazfocus'] },
      { name: 'TypeScript', projects: ['streamix', 'hazstore'], here: true },
      { name: 'React', projects: ['streamix', 'hazstore'], here: true },
    ],
  },
  {
    id: 'styling',
    label: 'Styling and UI',
    tier: 'core',
    note: 'Turning a design into layouts that hold up on every screen.',
    items: [
      { name: 'Tailwind CSS', projects: ['streamix'] },
      { name: 'Bootstrap' },
      { name: 'Responsive Design', projects: allWeb, here: true },
      { name: 'CSS Grid', projects: plainCssWeb, here: true },
      { name: 'Flexbox', projects: plainCssWeb, here: true },
      { name: 'UI/UX Implementation', projects: allWeb, here: true },
      { name: 'Figma' },
    ],
  },
  {
    id: 'engineering',
    label: 'Front-end engineering',
    tier: 'core',
    note: 'How the app behind the interface is put together.',
    items: [
      { name: 'Component Architecture', projects: ['streamix', 'hazstore'], here: true },
      { name: 'React Hooks', projects: ['streamix', 'hazstore'], here: true },
      { name: 'State Management', projects: ['streamix', 'wavemusic', 'hazstore', 'hazfocus'], here: true },
      { name: 'React Router', projects: ['streamix', 'hazstore'] },
      { name: 'REST API Integration', projects: ['streamix', 'hazstore', 'hazfocus', 'hazcast'], here: true },
      { name: 'Asynchronous JavaScript', projects: ['streamix', 'hazcast', 'wavemusic', 'hazstore'], here: true },
      { name: 'Form Handling', projects: ['hazstore', 'hazfocus'], here: true },
      { name: 'Error Handling', projects: ['streamix', 'hazstore', 'hazcast'], here: true },
      { name: 'Data Fetching', projects: ['streamix', 'hazcast', 'wavemusic', 'hazstore'], here: true },
      { name: 'Browser APIs', projects: ['wavemusic', 'hazcast', 'hazfocus', 'hazstore'], here: true },
    ],
  },
  {
    id: 'quality',
    label: 'Testing and quality',
    tier: 'core',
    note: 'Checking that it works, for everyone, and stays fast.',
    items: [
      { name: 'Vitest', projects: ['streamix', 'hazstore'], here: true },
      { name: 'React Testing Library', projects: ['streamix', 'hazstore'], here: true },
      { name: 'Unit Testing', projects: ['streamix', 'wavemusic', 'hazstore', 'hazcast', 'clipnest', 'kite'], here: true },
      { name: 'Component Testing', projects: ['streamix', 'hazstore'], here: true },
      { name: 'Playwright', projects: ['streamix', 'hazfocus', 'hazstore', 'hazcast'], here: true },
      { name: 'ESLint', projects: ['streamix', 'hazstore'], here: true },
      { name: 'Accessibility', projects: allWeb, here: true },
      { name: 'Performance Optimization', projects: ['streamix', 'hazstore', 'hazcast'], here: true },
    ],
  },
  {
    id: 'tools',
    label: 'Development tools',
    tier: 'supporting',
    note: 'What I use every day to write, test and ship code.',
    items: [{ name: 'Git' }, { name: 'GitHub' }, { name: 'VS Code' }, { name: 'Postman', projects: ['yes-halal'] }, { name: 'npm' }],
  },
  {
    id: 'supporting',
    label: 'Supporting knowledge',
    tier: 'supporting',
    note: 'Outside the browser: back end, data, desktop and mobile work from my studies and projects.',
    items: [
      { name: 'Node.js', projects: ['yes-halal'] },
      { name: 'Firebase', projects: ['yes-halal'] },
      { name: 'Supabase', projects: ['hazfocus'] },
      { name: 'SQL', projects: ['hazstore', 'hazfocus', 'clipnest'] },
      { name: 'SQLite', projects: ['hazstore', 'clipnest'] },
      { name: 'Cloudflare Workers', projects: ['hazstore'] },
      { name: 'C#', projects: ['clipnest', 'kite', 'islandbar'] },
      { name: '.NET', projects: ['clipnest', 'kite', 'islandbar'] },
      { name: 'Flutter', projects: ['yes-halal'] },
      { name: 'Dart', projects: ['yes-halal'] },
    ],
  },
];

export const coursework = ['Java', 'Python', 'C++', 'PHP', 'Kotlin', 'MySQL'];

export const spokenLanguages = ['Malay (native)', 'English (intermediate)', 'German (basic)'];

export const education: EducationEntry[] = [
  {
    period: '2024 – 2027',
    expected: true,
    title: 'Diploma in Software Engineering',
    place: 'German-Malaysian Institute',
    text: 'Currently studying software engineering with a focus on programming fundamentals and practical software development. My coursework includes:',
    list: ['Programming', 'Software development', 'Database systems', 'Mobile development', 'Web development'],
    badge: { label: 'CGPA', value: '3.70' },
  },
  {
    period: '2019 – 2024',
    title: 'Secondary Education — SPM',
    place: 'SMK Kem Terendak',
    text: 'Completed secondary education with an interest in science, mathematics, and computer-related subjects, which led me to study software engineering. Awards:',
    list: ['Pelajar Target SPM', 'Anugerah Cemerlang (SPM Trial)'],
    badge: { label: 'SPM results', value: '7A', note: '5A, 2A−, 1B+' },
  },
];

export const courses: Course[] = [
  { title: 'AWS AI & Cloud Skills Day', text: 'Mini hackathons on AI and cloud services, run by the AWS Student Builder Group.' },
  { title: 'Cisco Networking Academy — IT Essentials', text: 'Computer hardware, networking and IT support basics.' },
  { title: 'Cisco CCNA — Introduction to Networks', text: 'Network basics, addressing and how devices communicate.' },
  { title: 'Cisco — Introduction to IoT', text: 'How connected devices, sensors and data work together.' },
];

/** practical skills from projects, each one pointing at the projects that show it */
export const experienceAreas: ExperienceArea[] = [
  {
    title: 'React + TypeScript',
    text: 'Migrated Streamix and HazStore to strict TypeScript, with React Router, Context API, custom hooks, code splitting with React.lazy, and search and filters synced to the URL.',
    projects: ['streamix', 'hazstore'],
  },
  {
    title: 'Working with REST APIs',
    text: 'Fetched and displayed live data from TMDB (Streamix) and Open-Meteo (HazCast), with request caching, loading states and clear error messages.',
    projects: ['streamix', 'hazcast'],
  },
  {
    title: 'Interfaces without a framework',
    text: 'Built WaveMusic, HazCast and HazFocus in plain HTML, CSS and JavaScript: one state object or list as the source of truth, small render functions, saved data checked before it is used, and keyboard-friendly drawers and dialogs.',
    projects: ['wavemusic', 'hazcast', 'hazfocus'],
  },
  {
    title: 'Backend and databases',
    text: 'Wrote the Node.js API and Firestore data layer for Yes, Halal, added Firebase Authentication, and tested endpoints with Postman. For HazStore, wrote a Cloudflare Worker with a D1 database for stock, orders and passkey accounts.',
    projects: ['yes-halal', 'hazstore'],
  },
  {
    title: 'Native Windows apps',
    text: 'Built ClipNest, Kite and IslandBar in C# with WPF, calling Win32 clipboard, hotkey, tray and audio APIs directly, with per-monitor DPI and keyboard support.',
    projects: ['clipnest', 'kite', 'islandbar'],
  },
  {
    title: 'Automated testing',
    text: 'Wrote 55 Vitest + React Testing Library tests for Streamix and 206 for HazStore, with 23 and 82 Playwright browser tests, plus 125 unit tests for ClipNest and 103 for Kite, keeping core logic in separate, testable libraries.',
    projects: ['streamix', 'hazstore', 'clipnest', 'kite'],
  },
  {
    title: 'Leading a team',
    text: 'Led a four-member team on my final year project: deciding how the app is built, guiding each teammate on what to implement, and connecting front end to back end.',
    projects: ['yes-halal'],
  },
];

export const jobs: Job[] = [
  {
    period: 'Mar – Jun 2024',
    title: 'Laptop & Printer Service Technician',
    place: 'Terra Tech Venture',
    text: 'Diagnosed and repaired laptop and printer faults, and explained technical issues clearly to non-technical customers.',
  },
  {
    period: 'Short-term',
    title: 'Part-Time Beverage Maker',
    place: 'PERAH Juices',
    text: 'Served customers in a fast-paced setting, building communication, teamwork and time-management skills.',
  },
];

/** the about section: a short development story, rich text allowed */
export const about = {
  lede: 'A student developer who builds for the web, and cares how it feels to use.',
  heading: "Hello! I'm Hazim Aqil.",
  notes: [
    {
      label: 'Now',
      text: 'I am a **Software Engineering student** at **German-Malaysian Institute** in Malaysia, and **front-end development** is where I want to build my career. What I enjoy most is the part people actually touch: layouts that hold up on any screen, controls that work with a keyboard, and pages that load quickly.',
    },
    {
      label: 'Practice',
      text: 'Most of what I know comes from **building things**. **Streamix** taught me React, strict TypeScript, routing, custom hooks and testing with React Testing Library. I first built **HazStore** in plain JavaScript, rebuilt it in React and TypeScript, then gave it a small server of its own. **WaveMusic**, **HazCast** and **HazFocus** are plain JavaScript on purpose, so I understand the DOM, state and browser APIs without a framework doing it for me. This site is built the same way: Astro for the pages, React for the interactive parts, and tests for both.',
    },
    {
      label: 'Beyond',
      text: 'My studies and team work also took me outside the browser. I led a four-person team on **Yes, Halal**, a Flutter app where I wrote the Node.js API and connected the app to it, and I built three Windows tools in C# and WPF. That work helps me understand what sits behind an interface, though the interface is what I want to keep getting better at.',
    },
    {
      label: 'Next',
      text: 'I am still early, and I know it. I have an **internship placement confirmed**, and I want to use it to ship real work, get my code reviewed and learn how professional software is built and maintained. Front-end is still where I want to keep getting better.',
    },
  ],
  /** quick facts, each one backed by a project or my results */
  proof: [
    'Built 2 React + strict TypeScript apps covered by 261 Vitest and React Testing Library tests',
    'Built 3 web apps in plain JavaScript, with no framework or library',
    'Fetched live data from REST APIs (TMDB, Open-Meteo) with loading, error and stale-response handling',
    'Built keyboard-friendly drawers, modals and dialogs with focus that returns where it started',
    '5 web projects with live demos, 8 projects with public code on GitHub',
    'CGPA 3.70 in Diploma in Software Engineering',
  ],
  facts: [
    { label: 'Location', value: 'Melaka, Malaysia' },
    { label: 'Education', value: 'Diploma in Software Engineering' },
    { label: 'Focus', value: 'Front-End Development' },
    { label: 'Internship', value: 'Placement confirmed' },
  ],
};

/** how a project goes from idea to live demo, shown as rising steps on the home page */
export const processSteps: ProcessStep[] = [
  {
    title: 'Plan',
    text: 'I start from the person using it: the screens they need, every loading, empty and error state, and which choices should live in the URL so a view can be shared.',
    tools: ['Figma', 'User flows'],
  },
  {
    title: 'Build',
    text: 'Small components and custom hooks, strict TypeScript where it fits, and the logic kept in pure functions so it is easy to test and reuse.',
    tools: ['React', 'TypeScript', 'Vite'],
  },
  {
    title: 'Test',
    text: 'Unit and component tests for the logic, browser tests for the real flows on desktop and phone, and an accessibility check on every page.',
    tools: ['Vitest', 'Playwright', 'axe-core'],
  },
  {
    title: 'Ship',
    text: 'Every push runs lint, tests and the build in CI before it deploys. Then I measure the live site with Lighthouse and fix what it finds.',
    tools: ['GitHub Actions', 'GitHub Pages', 'Lighthouse'],
  },
];
