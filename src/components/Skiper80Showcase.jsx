import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowUpRight, X, ExternalLink } from 'lucide-react'
import './Skiper80Showcase.css'

export default function Skiper80Showcase({ 
  projects = [], 
  onSelect,
  maxItems = null
}) {
  const [hoveredIndex, setHoveredIndex] = useState(null)
  const [overlayProject, setOverlayProject] = useState(null)

  const displayedProjects = maxItems ? projects.slice(0, maxItems) : projects

  // Handle ESC key to close overlay modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setOverlayProject(null)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  return (
    <div className="skiper80-container">
      {/* Interactive Skiper80 List View */}
      <div 
        className="skiper80-list"
        onMouseLeave={() => setHoveredIndex(null)}
      >
        {displayedProjects.map((project, idx) => {
          const tags = project.tags || project.tech || []
          const indexStr = String(idx + 1).padStart(2, '0')
          const isRowHovered = hoveredIndex === idx

          return (
            <motion.div
              key={project._id || project.id || idx}
              className={`skiper80-item ${isRowHovered ? 'active-hover' : ''}`}
              onMouseEnter={() => setHoveredIndex(idx)}
              onClick={() => {
                if (onSelect) {
                  onSelect(project._id || project.id)
                } else {
                  setOverlayProject(project)
                }
              }}
              data-cursor="expand"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: idx * 0.06 }}
            >
              {/* Index number */}
              <div className="skiper80-index">
                //{indexStr}
              </div>

              {/* Title & Tagline */}
              <div className="skiper80-title-col">
                <h3 className="skiper80-title">{project.title}</h3>
                <p className="skiper80-tagline">
                  {project.tagline || project.client || 'Featured Architecture & Development'}
                </p>
              </div>

              {/* Description & Tech Tags */}
              <div className="skiper80-info-col">
                <p className="skiper80-desc">
                  {project.description || project.overview || ''}
                </p>
                <div className="skiper80-tags">
                  {tags.slice(0, 4).map((tag) => (
                    <span key={tag} className="skiper80-tag">
                      {tag}
                    </span>
                  ))}
                  {tags.length > 4 && (
                    <span className="skiper80-tag">+{tags.length - 4}</span>
                  )}
                </div>
              </div>

              {/* Action arrow button */}
              <div className="skiper80-action-col">
                <div className="skiper80-action-circle">
                  <ArrowUpRight size={20} />
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* Gallery to Overlay Transition Modal */}
      <AnimatePresence>
        {overlayProject && (
          <motion.div
            className="skiper80-overlay-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOverlayProject(null)}
          >
            <motion.div
              className="skiper80-overlay-modal"
              initial={{ scale: 0.9, y: 30, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.92, y: 20, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button 
                type="button" 
                className="skiper80-overlay-close"
                onClick={() => setOverlayProject(null)}
                aria-label="Close modal"
              >
                <X size={20} />
              </button>

              <div className="skiper80-overlay-content">
                <div className="skiper80-overlay-header">
                  <span style={{ color: 'var(--mint)', fontFamily: 'Space Mono', fontSize: '0.85rem' }}>
                    // PROJECT DETAILS
                  </span>
                  <h2 className="skiper80-overlay-title">{overlayProject.title}</h2>
                  <p style={{ color: 'var(--w50)', fontSize: '1rem' }}>
                    {overlayProject.tagline || overlayProject.client || ''}
                  </p>
                </div>

                <div className="skiper80-overlay-meta">
                  <div className="skiper80-meta-item">
                    <span className="skiper80-meta-label">Client</span>
                    <span className="skiper80-meta-val">{overlayProject.client || 'Internal / Personal'}</span>
                  </div>
                  <div className="skiper80-meta-item">
                    <span className="skiper80-meta-label">Timeline</span>
                    <span className="skiper80-meta-val">{overlayProject.timeline || 'Completed'}</span>
                  </div>
                  <div className="skiper80-meta-item">
                    <span className="skiper80-meta-label">Industry</span>
                    <span className="skiper80-meta-val">{overlayProject.industry || 'Tech / Web'}</span>
                  </div>
                </div>

                <p className="skiper80-overlay-body">
                  {overlayProject.overview || overlayProject.description || 'Comprehensive architecture with performant frontend interactions and robust backend integration.'}
                </p>

                <div className="skiper80-tags">
                  {(overlayProject.tags || overlayProject.tech || []).map((t) => (
                    <span key={t} className="skiper80-tag">{t}</span>
                  ))}
                </div>

                <div className="skiper80-overlay-actions">
                  <button
                    type="button"
                    className="skiper80-btn-primary"
                    onClick={() => {
                      const id = overlayProject._id || overlayProject.id
                      setOverlayProject(null)
                      if (onSelect) onSelect(id)
                    }}
                  >
                    <span>View Full Case Study</span>
                    <ArrowUpRight size={18} />
                  </button>

                  {overlayProject.link && (
                    <a
                      href={overlayProject.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="skiper80-btn-secondary"
                    >
                      <span>Live Site</span>
                      <ExternalLink size={16} />
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
