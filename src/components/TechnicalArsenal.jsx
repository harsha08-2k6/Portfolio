import { useState } from 'react'
import SkillIcon from './SkillIcon'

const CATEGORIES = [
  {
    title: 'PROGRAMMING LANGUAGES',
    color: '#A855F7',
    items: ['Python', 'Java', 'C'],
  },
  {
    title: 'WEB FUNDAMENTALS',
    color: '#F97316',
    items: ['HTML5', 'CSS3'],
  },
  {
    title: 'FRONTEND DEVELOPMENT',
    color: '#8B5CF6',
    items: ['React', 'Next.js', 'Tailwind CSS', 'Vite', 'JavaScript'],
  },
  {
    title: 'BACKEND DEVELOPMENT',
    color: '#F59E0B',
    items: ['FastAPI', 'Node.js', 'Express.js', 'Spring Boot'],
  },
  {
    title: 'DATABASES',
    color: '#10B981',
    items: ['PostgreSQL', 'MongoDB', 'SQL', 'Redis', 'Supabase'],
  },
  {
    title: 'CLOUD, DEVOPS & SECURITY',
    color: '#3B82F6',
    items: [
      'AWS',
      'Docker',
      'Linux',
      'Git',
      'GitHub',
      'GitHub Actions',
      'Network Security',
      'Cloud Security',
      'Nmap',
    ],
  },
  {
    title: 'MEDIA & DESIGN',
    color: '#EC4899',
    items: ['DaVinci Resolve', 'Adobe Photoshop', 'CapCut', 'Picsart', 'Figma'],
  },
]

const MATRIX_ROWS = [
  ['PYTHON', 'JAVA', 'JAVASCRIPT', 'C', 'HTML5', 'CSS3'],
  ['REACT', 'NEXT.JS', 'TAILWIND CSS', 'VITE', 'FASTAPI', 'NODE.JS', 'EXPRESS.JS', 'SPRING BOOT'],
  ['POSTGRESQL', 'MONGODB', 'SQL', 'REDIS', 'SUPABASE', 'AWS', 'DOCKER'],
  ['LINUX', 'GIT', 'GITHUB', 'GITHUB ACTIONS', 'NETWORK SECURITY', 'CLOUD SECURITY', 'NMAP'],
  ['DAVINCI RESOLVE', 'ADOBE PHOTOSHOP', 'CAPCUT', 'PICSART', 'FIGMA'],
]

const normalizeSkillId = (name) => name.trim().toLowerCase()

export default function TechnicalArsenal() {
  const [hoveredSkill, setHoveredSkill] = useState(null)

  return (
    <section className="arsenal-section" id="arsenal">
      <div className="section-inner">
        {/* Section Header */}
        <div className="projects-header-grid">
          <div className="projects-header-left slash-reveal reveal-left">
            <span className="slash-prefix">//</span>
            <span className="reveal-text-wrap">
              <span className="reveal-text-content">System Core</span>
            </span>
          </div>
          <div className="projects-header-right reveal-up">
            <h2>Technical<br />Arsenal</h2>
          </div>
        </div>

        <div className="projects-divider reveal-left" style={{ marginBottom: '4rem' }}>
          &lt;/
          <span className="projects-divider-line" />
          &gt;
        </div>

        {/* Matrix Box */}
        <div className="matrix-container reveal-up">
          <div className="matrix-grid">
            {MATRIX_ROWS.map((row, rIdx) => (
              <div className="matrix-row" key={rIdx}>
                {row.map((word) => {
                  const id = normalizeSkillId(word)
                  const isHovered = hoveredSkill === id
                  return (
                    <span
                      key={id}
                      className={`matrix-word ${isHovered ? 'active' : ''}`}
                      onMouseEnter={() => setHoveredSkill(id)}
                      onMouseLeave={() => setHoveredSkill(null)}
                    >
                      {word}
                    </span>
                  )
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Categories Grid */}
        <div className="arsenal-columns-grid">
          {CATEGORIES.map((col) => (
            <div className="arsenal-card reveal-up" key={col.title}>
              <div className="card-header">
                <span
                  className="card-dot"
                  style={{ backgroundColor: col.color, boxShadow: `0 0 8px ${col.color}` }}
                />
                <span className="card-title">{col.title}</span>
              </div>
              <ul className="card-list">
                {col.items.map((item) => {
                  const id = normalizeSkillId(item)
                  const isHovered = hoveredSkill === id
                  return (
                    <li
                      key={id}
                      className={`card-item ${isHovered ? 'active' : ''}`}
                      onMouseEnter={() => setHoveredSkill(id)}
                      onMouseLeave={() => setHoveredSkill(null)}
                    >
                      <span className="skill-icon-wrap">
                        <SkillIcon name={item} />
                      </span>
                      <span className="skill-name">{item}</span>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
