import logoImg from '@/assets/img/Logo.webp'
import portraitImg from '@/assets/img/profile.webp'
import type { Profile } from '@/types/portfolio'

export const profile: Profile = {
  fullName: 'John Ruell A. San Lorenzo',
  shortName: 'Ruell',
  headline: 'Build your dream with me.',
  tagline: "Let's create something amazing together!",
  heroIntro:
    'Turning complex ideas into clean, functional, and user-centered solutions. Whether you are launching a new product or refining an existing one, I bring the technical and creative focus needed to deliver reliable software.',
  bio: [
    "Hello! I'm John Ruell A. San Lorenzo, a Bachelor of Science in Information Technology student at the Polytechnic University of the Philippines - Biñan. I enjoy creating practical, fast, and user-friendly digital experiences.",
    'My focus lies at the intersection of web development, system architecture, and UI/UX design. I like solving real-world problems through clean, maintainable code and steady learning — from responsive front-end interfaces to dependable back-end APIs.',
  ],
  roleLabel: 'BS Information Technology Student · Full-Stack Developer',
  education: {
    degree: 'BS Information Technology',
    school: 'Polytechnic University of the Philippines',
    campus: 'Biñan Campus',
  },
  currentFocus: 'Full-Stack Web Development & Modern Frameworks',
  email: 'johnruellsanlorenzo20@gmail.com',
  portrait: portraitImg,
  portraitAlt: 'Portrait of John Ruell A. San Lorenzo',
  logo: logoImg,
  cvFilename: 'John_Ruell_San_Lorenzo_CV',
}
