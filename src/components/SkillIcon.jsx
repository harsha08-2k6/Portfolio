import {
  Shield,
  Cloud,
  Radar,
  Terminal,
  Database,
  Code2,
  Scissors,
  Sparkles,
  Server,
} from 'lucide-react'

/**
 * Renders a recognizable 15x15 technology logo or security/domain icon
 * without adding external icon-pack dependencies.
 */
export default function SkillIcon({ name, className = 'skill-icon-svg' }) {
  const key = name.toLowerCase()

  switch (key) {
    case 'python':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path d="M12 2c-2.7 0-2.5 1.2-2.5 1.2v1.3h2.6v.4H6.9C4.7 4.9 4 6.5 4 8.5v2.2c0 1.9.8 3.3 2.8 3.3H8.5v-1.9c0-1.6 1.3-2.9 2.9-2.9h4.1c1.3 0 2.4-1.1 2.4-2.4V4.5C17.9 2.8 15.6 2 12 2Z" fill="#3776AB" />
          <path d="M12 22c2.7 0 2.5-1.2 2.5-1.2v-1.3h-2.6v-.4h5.2c2.2 0 2.9-1.6 2.9-3.6v-2.2c0-1.9-.8-3.3-2.8-3.3h-1.7v1.9c0 1.6-1.3 2.9-2.9 2.9H8.5c-1.3 0-2.4 1.1-2.4 2.4v2.3C6.1 21.2 8.4 22 12 22Z" fill="#FFD43B" />
        </svg>
      )
    case 'javascript':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="3" fill="#F7DF1E" />
          <path d="M10.5 17.2c0 1.4-.8 2.1-2 2.1-.9 0-1.5-.4-1.9-1l1-.7c.2.4.5.6.9.6.4 0 .7-.2.7-.9v-4.8h1.3v4.7Zm2.4.2c.3.5.8.9 1.6.9.7 0 1.1-.3 1.1-.8 0-.5-.4-.7-1.2-1.1l-.4-.2c-1.1-.5-1.9-1.1-1.9-2.3 0-1.1.9-2 2.2-2 1 0 1.7.3 2.2 1.2l-1.1.7c-.2-.4-.5-.6-.9-.6s-.7.2-.7.6c0 .4.3.6 1 .9l.4.2c1.3.6 2.1 1.1 2.1 2.5 0 1.4-1.1 2.2-2.6 2.2-1.4 0-2.3-.7-2.8-1.6l1.1-.6Z" fill="#111" />
        </svg>
      )
    case 'typescript':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="3" fill="#3178C6" />
          <path d="M13.2 12.2H11v6.6H9.4v-6.6H7.2v-1.3h6v1.3Zm1.4 5.2c.4.3 1 .5 1.7.5.7 0 1.1-.3 1.1-.7s-.3-.6-1.1-.9l-.5-.2c-1.1-.4-1.7-1-1.7-2 0-1.1.9-1.9 2.3-1.9.9 0 1.5.2 2 .6l-.6 1.1c-.4-.3-.9-.4-1.4-.4-.6 0-.9.3-.9.6 0 .4.3.6 1 .9l.5.2c1.2.4 1.8 1 1.8 2.1 0 1.2-1 2.1-2.6 2.1-.9 0-1.8-.3-2.3-.7l.7-1.2Z" fill="#fff" />
        </svg>
      )
    case 'java':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path d="M8.5 17.5s-.8.5.6.6c1.7.2 2.6.2 4.5-.2 0 0 .5.3 1.2.6-4.2 1.8-9.5-.1-6.3-1Zm-.5-2.3s-.9.7.5.8c1.9.2 3.4.2 6-.3 0 0 .3.3.9.5-5.1 1.5-10.8.1-7.4-1Z" fill="#E76F00" />
          <path d="M13.2 11.4c1.1 1.2-.3 2.3-.3 2.3s2.8-1.4 1.5-3.2c-1.2-1.7-2.1-2.5 2.9-5.4 0 0-7.9 2-4.1 6.3Z" fill="#5382A1" />
          <path d="M17.5 19.2s.6.5-.7.9c-2.5.8-10.3 1-12.5 0-.8-.3.7-.8 1.2-.9.5-.1.8-.1.8-.1-.9-.6-5.8 1.2-2.5 1.8 9.1 1.5 16.5-.7 13.7-1.7Z" fill="#5382A1" />
        </svg>
      )
    case 'c':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <polygon points="12,2 21,7 21,17 12,22 3,17 3,7" fill="#00599C" />
          <path d="M15.4 14.3A4.2 4.2 0 1 1 15.4 9.7l-1.9 1.1a2 2 0 1 0 0 2.4l1.9 1.1Z" fill="#fff" />
        </svg>
      )
    case 'html5':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path d="M4 3h16l-1.5 16.2L12 21l-6.5-1.8L4 3Z" fill="#E34F26" />
          <path d="M12 4.5v15l5.2-1.4L18.4 4.5H12Z" fill="#EF652A" />
          <path d="M7.5 7.5h9l-.3 2.2H9.9l.2 2.2h5.8l-.6 5.2-3.3.9-3.3-.9-.2-2.4h2.1l.1 1.1 1.3.4 1.3-.4.2-2H8l-.5-6.3Z" fill="#fff" />
        </svg>
      )
    case 'css3':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path d="M4 3h16l-1.5 16.2L12 21l-6.5-1.8L4 3Z" fill="#1572B6" />
          <path d="M12 4.5v15l5.2-1.4L18.4 4.5H12Z" fill="#33A9DC" />
          <path d="M7.5 7.5h9l-.3 2.2H12l3.9 1.6-.4 4.8-3.5 1-3.5-1-.2-2.3h2.1l.1 1 1.5.4 1.5-.4.2-2.1H7.8l-.3-2.1 4.1-1.6H7.7l-.2-1.5Z" fill="#fff" />
        </svg>
      )
    case 'react':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="2.1" fill="#61DAFB" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.8" stroke="#61DAFB" strokeWidth="1.4" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.8" stroke="#61DAFB" strokeWidth="1.4" transform="rotate(60 12 12)" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.8" stroke="#61DAFB" strokeWidth="1.4" transform="rotate(120 12 12)" />
        </svg>
      )
    case 'next.js':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="10" fill="#111" stroke="#fff" strokeWidth="1.2" />
          <path d="M8.5 16.5v-9l8.5 11.2M15.5 7.5v5.8" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      )
    case 'tailwind css':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path d="M12 6c-2.7 0-4.3 1.3-5 4 1-1.3 2.2-1.8 3.5-1.5.8.2 1.3.7 1.9 1.3 1 1 2.1 2.2 4.6 2.2 2.7 0 4.3-1.3 5-4-1 1.3-2.2 1.8-3.5 1.5-.8-.2-1.3-.7-1.9-1.3C15.6 7.2 14.5 6 12 6Zm-5 6c-2.7 0-4.3 1.3-5 4 1-1.3 2.2-1.8 3.5-1.5.8.2 1.3.7 1.9 1.3 1 1 2.1 2.2 4.6 2.2 2.7 0 4.3-1.3 5-4-1 1.3-2.2 1.8-3.5 1.5-.8-.2-1.3-.7-1.9-1.3-1-1-2.1-2.2-4.6-2.2Z" fill="#38BDF8" />
        </svg>
      )
    case 'vite':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path d="M21 5.2 12.4 20.6a.6.6 0 0 1-1 0L3 5.2a.6.6 0 0 1 .7-.9l8.2 1.5a.6.6 0 0 0 .2 0l8.2-1.5a.6.6 0 0 1 .7.9Z" fill="#646CFF" />
          <path d="M16.2 3.2 10.6 4.3a.4.4 0 0 0-.3.4l-.4 6.5a.4.4 0 0 0 .5.4l1.6-.4c.3-.1.6.2.5.5l-.5 2.4c-.1.3.2.6.5.5l1-.3c.3-.1.6.2.5.5l-.8 3.6c-.1.4.4.6.6.2l.2-.3 4.8-9.5c.1-.3-.1-.6-.5-.5l-1.6.3c-.3.1-.6-.2-.5-.5l1.1-3.7c.1-.3-.2-.6-.6-.5Z" fill="#FFD62E" />
        </svg>
      )
    case 'fastapi':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="10" fill="#009688" />
          <path d="M13.2 5.5 7.5 13h4.2l-.9 5.5 5.7-7.5h-4.2l.9-5.5Z" fill="#fff" />
        </svg>
      )
    case 'node.js':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <polygon points="12,2 21,7 21,17 12,22 3,17 3,7" fill="#339933" />
          <path d="M12 7.5 16.5 10v4l-4.5 2.5L7.5 14v-4L12 7.5Z" fill="#fff" fillOpacity="0.22" />
        </svg>
      )
    case 'express.js':
      return <Server className={className} style={{ color: '#e2e8f0' }} aria-hidden="true" />
    case 'spring boot':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path d="M19.8 5.2c-1.1 2.2-3 3.2-5.3 3.4C9.1 9 6 12.6 6 17c0 1.3.4 2.4 1 3.3C10.5 21.8 15.6 21 18.6 17.5c2.6-3 2.8-8.1 1.2-12.3Z" fill="#6DB33F" />
          <circle cx="9.2" cy="17.2" r="1.3" fill="#fff" />
        </svg>
      )
    case 'postgresql':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <circle cx="12" cy="11" r="7.5" fill="#336791" />
          <path d="M9.5 10.5c0-.8.7-1.5 1.5-1.5s1.5.7 1.5 1.5v5.5h-1.5v-3.5h-1.5v-2Zm4.5 0c0-.8.7-1.5 1.5-1.5s1.5.7 1.5 1.5v3.5c0 1.4-1.1 2.5-2.5 2.5" stroke="#fff" strokeWidth="1.4" fill="none" strokeLinecap="round" />
        </svg>
      )
    case 'mongodb':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path d="M12 2.5s5.2 4.8 5.2 10.7c0 3.7-2.2 6.3-4.6 7.5V22h-1.2v-1.3C9 19.5 6.8 16.9 6.8 13.2 6.8 7.3 12 2.5 12 2.5Z" fill="#47A248" />
          <path d="M12 2.5v18.2c2.4-1.2 4.6-3.8 4.6-7.5C16.6 7.3 12 2.5 12 2.5Z" fill="#599636" />
        </svg>
      )
    case 'sql':
      return <Database className={className} style={{ color: '#38bdf8' }} aria-hidden="true" />
    case 'redis':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path d="M12 4 3 8.2 12 12.5 21 8.2 12 4Z" fill="#DC382D" />
          <path d="m3 12 9 4.3 9-4.3M3 15.8l9 4.2 9-4.2" stroke="#DC382D" strokeWidth="2" fill="none" strokeLinejoin="round" />
        </svg>
      )
    case 'supabase':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path d="M13.5 21c-.6.7-1.7.3-1.7-.6V13h7.3c1 0 1.6 1.2.9 2L13.5 21Z" fill="#3ECF8E" />
          <path d="M10.5 3c.6-.7 1.7-.3 1.7.6V11H4.9c-1 0-1.6-1.2-.9-2L10.5 3Z" fill="#3ECF8E" fillOpacity="0.7" />
        </svg>
      )
    case 'aws':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path d="M5 14.5c4.2 3.2 9.8 3.2 14 0" stroke="#FF9900" strokeWidth="2" strokeLinecap="round" />
          <path d="M17.2 13.6 19.5 14l-.4 2.3" stroke="#FF9900" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M6.8 11.2 8.4 6.5h1.2l1.6 4.7M7.3 9.7h3M12 6.5l1 4.7 1.2-3.5 1.2 3.5 1-4.7" stroke="#f8fafc" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 'docker':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path d="M5 10h2.4v2.2H5V10Zm3 0h2.4v2.2H8V10Zm3 0h2.4v2.2H11V10Zm3 0h2.4v2.2H14V10Zm-6-2.8h2.4v2.2H8V7.2Zm3 0h2.4v2.2H11V7.2Z" fill="#2496ED" />
          <path d="M21.5 12.6c-.6-.4-1.9-.6-2.9-.3-.1-1-.7-1.9-1.6-2.5l-.3-.2-.2.3c-.4.6-.5 1.7-.2 2.5-.3.2-.8.4-1.5.4H3.2c-.3 1.8.2 4.1 1.6 5.6 1.3 1.4 3.3 2.1 5.8 2.1 5.5 0 9.6-2.5 11.4-7.1.3 0 1-.1 1.4-.7l.1-.2-.2-.2Z" fill="#2496ED" />
        </svg>
      )
    case 'kubernetes':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <polygon points="12,2.5 20.5,6.6 22.5,15.8 16.5,21.5 7.5,21.5 1.5,15.8 3.5,6.6" fill="#326CE5" />
          <circle cx="12" cy="12" r="3.6" fill="none" stroke="#fff" strokeWidth="1.4" />
          <path d="M12 6v2.5M12 15.5V18M6.8 9l2.2 1.3M15 13.7l2.2 1.3M17.2 9 15 10.3M9 13.7 6.8 15" stroke="#fff" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      )
    case 'linux':
      return <Terminal className={className} style={{ color: '#facc15' }} aria-hidden="true" />
    case 'git':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="4.5" y="4.5" width="15" height="15" rx="2.5" transform="rotate(45 12 12)" fill="#F05032" />
          <circle cx="10" cy="9" r="1.4" fill="#fff" />
          <circle cx="10" cy="15" r="1.4" fill="#fff" />
          <circle cx="15" cy="12" r="1.4" fill="#fff" />
          <path d="M10 10.4v3.2M11 9.8l3 1.6" stroke="#fff" strokeWidth="1.4" />
        </svg>
      )
    case 'github':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="#f8fafc" aria-hidden="true">
          <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.15-1.11-1.46-1.11-1.46-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.89 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.58 9.58 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.69-4.57 4.93.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />
        </svg>
      )
    case 'github actions':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="9.5" stroke="#2088FF" strokeWidth="1.8" />
          <polygon points="10,8.5 16,12 10,15.5" fill="#2088FF" />
        </svg>
      )
    case 'network security':
      return <Shield className={className} style={{ color: '#34d399' }} aria-hidden="true" />
    case 'cloud security':
      return <Cloud className={className} style={{ color: '#38bdf8' }} aria-hidden="true" />
    case 'nmap':
      return <Radar className={className} style={{ color: '#22d3ee' }} aria-hidden="true" />
    case 'metasploit':
      return <Terminal className={className} style={{ color: '#f87171' }} aria-hidden="true" />
    case 'davinci resolve':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <circle cx="12" cy="7.5" r="3.6" fill="#FF5A5F" />
          <circle cx="7.8" cy="15" r="3.6" fill="#22C55E" />
          <circle cx="16.2" cy="15" r="3.6" fill="#3B82F6" />
        </svg>
      )
    case 'adobe photoshop':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="4" fill="#001E36" stroke="#31A8FF" strokeWidth="1.4" />
          <text x="5.5" y="16" fill="#31A8FF" fontSize="10.5" fontWeight="700" fontFamily="sans-serif">Ps</text>
        </svg>
      )
    case 'capcut':
      return <Scissors className={className} style={{ color: '#f8fafc' }} aria-hidden="true" />
    case 'picsart':
      return <Sparkles className={className} style={{ color: '#e879f9' }} aria-hidden="true" />
    case 'figma':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path d="M9 3h3v6H9a3 3 0 1 1 0-6Z" fill="#F24E1E" />
          <path d="M12 3h3a3 3 0 1 1 0 6h-3V3Z" fill="#FF7262" />
          <path d="M9 9h3v6H9a3 3 0 1 1 0-6Z" fill="#A259FF" />
          <path d="M9 15h3v3a3 3 0 1 1-3-3Z" fill="#0ACF83" />
          <circle cx="15" cy="12" r="3" fill="#1ABCFE" />
        </svg>
      )
    default:
      return <Code2 className={className} style={{ color: '#78ed95' }} aria-hidden="true" />
  }
}
