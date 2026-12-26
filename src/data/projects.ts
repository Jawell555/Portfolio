import bmsDesktopImg from '@/assets/img/BMSD.webp'
import bmsWebImg from '@/assets/img/BMSW.webp'
import iskoLendImg from '@/assets/img/IskoLend.webp'
import timeApiImg from '@/assets/img/TimeManagementAPI.webp'
import kolehiyohooImg from '@/assets/img/Kolehiyohoo.webp'
import canteenaImg from '@/assets/img/Canteena.webp'
import valsensImg from '@/assets/img/ValSens.webp'
import type { Project } from '@/types/portfolio'

export const projects: Project[] = [
  {
    id: 'kolehiyohoo',
    title: 'Kolehiyohoo',
    category: 'Full-Stack Web Platform',
    featured: true,
    collaboration: 'Capstone / Group',
    summary:
      'A college and university discovery platform helping students compare institutions, programs, admission requirements, reviews, and campus commute routes.',
    overview:
      'Kolehiyohoo brings higher-education research into one organized web platform. Students can search institutions, review academic programs and admission requirements, explore campus commute routes, read community reviews with sentiment insights, and bookmark schools and courses. Institutions and administrators have dedicated portals to manage school profiles, program requests, approvals, and analytics.',
    highlights: [
      'Student directory for discovering schools, academic programs, and admission requirements',
      'Verified platform reviews and synced community discussions with sentiment analysis',
      'Interactive campus commute and transit route viewing for prospective students',
      'Bookmarked schools and courses paired with Google sign-in and email OTP verification',
      'Dedicated institution and administrator portals with approval workflows and analytics',
    ],
    technologies: ['Vue 3', 'Laravel 12', 'PostgreSQL', 'REST APIs', 'Leaflet'],
    image: kolehiyohooImg,
    imageAlt: 'Screenshot of the Kolehiyohoo college and university discovery platform',
    placeholderTheme: 'kolehiyohoo',
    links: [{
        label: 'Kolehiyohoo',
        url: 'https://www.kolehiyohoo.app',
        kind: 'live',
    },
    {
        label: 'Kolehiyohoo Front-end',
        url: 'https://github.com/Jawell555/KolehiYohoo-FE',
        kind: 'github',
    },
    {
        label: 'Kolehiyohoo Back-end',
        url: 'https://github.com/Jawell555/KolehiYohoo-BE',
        kind: 'github',
    },
    ],
  },
  {
    id: 'canteena',
    title: 'Canteena',
    category: 'Full-Stack Web Application',
    featured: true,
    collaboration: 'Group',
    summary:
      'A canteen pre-ordering and kitchen queue management system with live stock tracking, checkout holds, GCash or cash payments, and real-time order tracking.',
    overview:
      'Canteena streamlines campus canteen ordering for both customers and kitchen staff. Guests and registered customers can browse live-stock menus, customize items, hold inventory during checkout, pay via GCash or counter cash, track daily queue numbers (#001–#999), view digital receipts, and leave post-order feedback. Staff and administrators manage incoming orders, tender calculations, sold-out toggles, menus, announcements, and sales reports.',
    highlights: [
      'Categorized menu with live stock counts, sold-out states, and custom item notes',
      'Atomic 10-minute inventory holds during checkout with daily queue numbering (#001–#999)',
      'GCash proof verification and counter cash tender calculation for staff',
      'Guest and registered customer support with order tracking, receipts, and ratings',
      'Dedicated staff kitchen queue and admin reporting, menu, and support ticket tools',
    ],
    technologies: ['Vue 3', 'Laravel 12', 'PostgreSQL', 'Tailwind CSS', 'REST APIs'],
    image: canteenaImg,
    imageAlt: 'Screenshot of the Canteena pre-ordering and kitchen queue web application',
    placeholderTheme: 'canteena',
    links:[ {
        label: 'Canteena',
        url: 'https://canteen-fe.pages.dev',
        kind: 'live',
    },
    {
        label: 'Canteena Front-end',
        url: 'https://github.com/Jawell555/Canteen-FE',
        kind: 'github',
    },
    {
        label: 'Canteena Back-end',
        url: 'https://github.com/Jawell555/Canteen-BE',
        kind: 'github',
    },
  ],
  },
  {
    id: 'valsens',
    title: 'ValSens',
    category: '3D Web App · PWA',
    featured: true,
    collaboration: 'Solo',
    summary:
      'A local-first 3D Valorant sensitivity calibration arena using PSA A/B brackets, Pointer Lock aim drills, HRTF spatial audio, and biomechanical telemetry.',
    overview:
      'ValSens helps FPS players dial in their mouse sensitivity through an interactive Three.js 3D calibration arena rather than guesswork. Built with a strict pure-core architecture, it pairs physical swipe baseline measurements and blind PSA A/B rounds with flick, tracking, angle-peek, and target-switch drills, pure Web Audio HRTF cues, Monitor Match 0% scoped guidance, and offline-capable PWA storage with JSON backup.',
    highlights: [
      'Lazy-loaded Three.js 3D calibration arena with Pointer Lock and unadjusted mouse input',
      'Deterministic PSA bracket schedules (full 7-round, fine-tune, and scoped zoom calibration)',
      'Aim drills (flick/micro, strafing tracking, angle-peek, target-switch) with overshoot & accuracy telemetry',
      'Pure Web Audio API 3D HRTF spatial spawn pings and hit feedback with zero external audio assets',
      'Local-first offline PWA with mouse profile presets, cross-session trend diagnostics, and JSON export/import',
    ],
    technologies: ['React 19', 'TypeScript', 'Three.js', 'Web Audio API', 'PWA'],
    image: valsensImg,
    imageAlt: 'Screenshot of the ValSens 3D sensitivity calibration arena',
    placeholderTheme: 'valsens',
    links: [
      {
        label: 'ValSens',
        url: 'https://valsensapp.vercel.app',
        kind: 'live',
      },
      {
        label: 'Source Code',
        url: 'https://github.com/Jawell555/ValSens-Repo',
        kind: 'github',
      },
    ],
  },
  {
    id: 'bms-desktop',
    title: 'Bank Management System (Desktop)',
    category: 'Desktop Application',
    featured: false,
    collaboration: 'Group',
    summary:
      'A desktop banking application built collaboratively with Java and MySQL for managing core account records and transactions.',
    overview:
      'A group desktop software project built to practice object-oriented application structure, relational database design, and collaborative delivery for banking workflows.',
    highlights: [
      'Core account management and transaction recording workflows',
      'Structured relational persistence powered by MySQL',
      'Delivered collaboratively as a team project using Java',
    ],
    technologies: ['Java', 'MySQL'],
    image: bmsDesktopImg,
    imageAlt: 'Screenshot of the Bank Management System desktop application',
    placeholderTheme: null,
    links: [
      {
        label: 'Source Code',
        url: 'https://github.com/Jawell555/BankManagementSystem',
        kind: 'github',
      },
    ],
  },
  {
    id: 'bms-web',
    title: 'Bank Management System (Web)',
    category: 'Web Application',
    featured: false,
    collaboration: 'Solo',
    summary:
      'A responsive web-based evolution of the Bank Management System built with HTML, CSS, JavaScript, and Supabase.',
    overview:
      'Created to sharpen front-end responsiveness and cloud-backed web development skills by translating desktop banking workflows into an accessible browser application.',
    highlights: [
      'Responsive interface designed for desktop and mobile browsers',
      'Cloud-backed data storage and auth integration via Supabase',
      'Deployed publicly on Vercel for live review',
    ],
    technologies: ['HTML / CSS', 'JavaScript', 'Supabase'],
    image: bmsWebImg,
    imageAlt: 'Screenshot of the Bank Management System web application',
    placeholderTheme: null,
    links: [
      {
        label: 'Live Demo',
        url: 'https://bank-management-ashen.vercel.app/',
        kind: 'live',
      },
      {
        label: 'Source Code',
        url: 'https://github.com/Jawell555/BankManagement',
        kind: 'github',
      },
    ],
  },
  {
    id: 'time-management-api',
    title: 'Employee Time Logs (API)',
    category: 'Backend REST API',
    featured: false,
    collaboration: 'Solo',
    summary:
      'A RESTful API for managing employee time logs, designed with C# and MySQL for structured data management and retrieval.',
    overview:
      'Focused on clean backend endpoint design and relational query structure for tracking employee attendance and timekeeping records across separate API and client repositories.',
    highlights: [
      'RESTful API endpoints for recording and retrieving employee time logs',
      'Built with C# and backed by a MySQL database schema',
      'Paired with a separate TimeKeeping repository',
    ],
    technologies: ['C#', 'MySQL', 'REST APIs'],
    image: timeApiImg,
    imageAlt: 'Preview of the Employee Time Logs API project',
    placeholderTheme: null,
    links: [
      {
        label: 'API Repository',
        url: 'https://github.com/Jawell555/TimeManagementAPI',
        kind: 'github',
      },
      {
        label: 'TimeKeeping Repo',
        url: 'https://github.com/Jawell555/TimeKeeping',
        kind: 'github',
      },
    ],
    availabilityNote: 'Source code is available on GitHub; not currently deployed.',
  },
  {
    id: 'iskolend',
    title: 'IskoLend - PUPBC Lending Tracker App',
    category: 'Campus Inventory System',
    featured: false,
    collaboration: 'Group',
    summary:
      'A collaborative campus item lending and inventory management system developed with C# and MySQL.',
    overview:
      'Built with a student team for PUP Biñan to organize borrowed equipment records, monitor available stock, and simplify day-to-day lending accountability.',
    highlights: [
      'Item borrowing, return tracking, and inventory visibility',
      'Relational database design using MySQL',
      'Developed collaboratively with C#',
    ],
    technologies: ['C#', 'MySQL'],
    image: iskoLendImg,
    imageAlt: 'Screenshot of the IskoLend PUPBC lending tracker application',
    placeholderTheme: null,
    links: [
      {
        label: 'Source Code',
        url: 'https://github.com/RafaelAntonioDee/IskoLend',
        kind: 'github',
      },
    ],
  },
]
