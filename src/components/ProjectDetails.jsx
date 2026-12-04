import { useState, useEffect } from 'react'
import { ProjectCard } from './Projects'
import { client } from '../client'

// Structured research extensions for research-oriented projects
const RESEARCH_EXTRAS = {
  phishguard: {
    kicker: '// RESEARCH & ENGINEERING • ONGOING',
    researchDatasets: [
      { dataset: 'PhiUSIIL', records: '235,795 records' },
      { dataset: 'Wangchuk', records: '129,777 records' },
    ],
    experimentalResults: [
      { evaluation: 'XGBoost 5-fold CV', result: '99.62%' },
      { evaluation: 'Repeated CV on 50K samples', result: '99.50%' },
      { evaluation: 'Domain-disjoint evaluation', result: '99.66%' },
      { evaluation: 'Cross-dataset performance', result: '3.84%', highlight: 'warn' },
      { evaluation: 'Shortcut baseline', result: '3.81%', highlight: 'warn' },
      { evaluation: 'Prediction latency', result: '0.0140 ms' },
    ],
    experimentalNote:
      'The cross-dataset result is particularly important: it demonstrates a substantial generalisation problem despite very high internal validation scores.',
    researchContribution:
      'The main contribution is not simply achieving high classification accuracy. It is investigating why high-performing URL phishing classifiers can fail dramatically when transferred to a different dataset, highlighting the gap between benchmark performance and practical deployment.',
  },
}

export default function ProjectDetails({ projectId, setActiveProjectId, navigateToSection, showAllProjects }) {
  const [currentProject, setCurrentProject] = useState(null)
  const [otherProjects, setOtherProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState(null)
  const [showToastClass, setShowToastClass] = useState(false)
  // Fetch project data (either static or from Sanity)
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    setLoading(true)

    // Fetch from Sanity
    client.fetch(`*[_type == "project" && _id == $id][0]`, { id: projectId })
      .then(res => {
        if (res) {
          const derivedTags =
            Array.isArray(res.tags) && res.tags.length > 0
              ? res.tags
              : Array.isArray(res.tech) && res.tech.length > 0
              ? res.tech
              : Array.isArray(res.techStack)
              ? res.techStack.flatMap(t => (t.value ? t.value.split(',').map(s => s.trim()).filter(Boolean) : []))
              : [];

          const researchKey = (res.title || '').trim().toLowerCase()
          const researchExtra = RESEARCH_EXTRAS[researchKey] || {}

          setCurrentProject({
            id: res._id,
            title: res.title || "Project",
            kicker: researchExtra.kicker || "// CASE STUDY",
            tagline: res.tagline || (res.description ? res.description.substring(0, 100) + "..." : ""),
            liveLink: res.link || null,
            github: res.github || null,
            useGithubReadme: res.useGithubReadme || false,
            client: res.client || "Personal Project",
            industry: res.industry || "Software",
            timeline: res.timeline || "Recent",
            tags: [...new Set(derivedTags)],
            technologies: derivedTags.length > 0 ? [...new Set(derivedTags)].join(", ") : "Full-Stack",
            overview: res.overview || res.description || "No overview available.",
            role: res.role || [],
            techStack: res.techStack || (res.tags || []).map(t => ({ label: "Tech", value: t })),
            features: res.features || [],
            structure: res.structure || "",
            structureBullets: res.structureBullets || [],
            challenges: res.challenges || [],
            researchDatasets: res.researchDatasets || researchExtra.researchDatasets || [],
            experimentalResults: res.experimentalResults || researchExtra.experimentalResults || [],
            experimentalNote: res.experimentalNote || researchExtra.experimentalNote || "",
            researchContribution: res.researchContribution || researchExtra.researchContribution || "",
          })

          // Fetch other projects
          client.fetch(`*[_type == "project" && _id != $id][0...4]`, { id: projectId })
            .then(data => setOtherProjects(data || []))
            .catch(console.error)
        } else {
          setCurrentProject(null)
        }
        setLoading(false)
      })
      .catch(err => {
        console.error(err)
        setCurrentProject(null)
        setLoading(false)
      })
  }, [projectId])

  const triggerToast = (message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => setShowToastClass(true), 10)
    const timer = setTimeout(() => {
      setShowToastClass(false)
      setTimeout(() => setToast(null), 400)
    }, 4000)
    return () => clearTimeout(timer)
  }

  const closeToast = () => {
    setShowToastClass(false)
    setTimeout(() => setToast(null), 400)
  }

  if (loading) {
    return (
      <div className="project-details-page">
        <div className="section-inner" style={{ textAlign: 'center', padding: '100px 0' }}>
          <h2>Loading project...</h2>
        </div>
      </div>
    )
  }

  if (!currentProject) {
    return (
      <div className="project-details-page">
        <div className="section-inner" style={{ textAlign: 'center', padding: '100px 0' }}>
          <h2>Project not found</h2>
          <a href="#" className="btn-live-preview" style={{ marginTop: '20px' }} onClick={(e) => { e.preventDefault(); navigateToSection('projects'); }}>
            Back to Home
          </a>
        </div>
      </div>
    )
  }

  return (
    <div className="project-details-page">
      <div className="section-inner">
        <div className="project-details-container">
          {/* Breadcrumbs */}
          <div className="details-breadcrumbs">
            <a href="#home" onClick={(e) => { e.preventDefault(); navigateToSection('hero'); }}>// Home</a>
            <span>//</span>
            <a href="#projects" onClick={(e) => { 
              e.preventDefault(); 
              if (showAllProjects) {
                setActiveProjectId(null);
              } else {
                navigateToSection('projects'); 
              }
            }}>Portfolio</a>
            <span>//</span>
            <span style={{ color: 'var(--white)' }}>{currentProject.title}</span>
          </div>

          {/* Hero Section */}
          <div className="details-hero-grid">
            <div className="details-hero-left">
              <span className="details-hero-kicker">{currentProject.kicker}</span>
              <h1 className="details-hero-title">{currentProject.title}</h1>
              <p className="details-hero-tagline">{currentProject.tagline}</p>
              <div className="details-hero-actions">
                {currentProject.liveLink && currentProject.liveLink !== '#' && (
                  <a
                    href={currentProject.liveLink}
                    className="btn-live-preview"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Live Preview <span>↗</span>
                  </a>
                )}
                {currentProject.github && (
                  <a
                    href={currentProject.github}
                    className={currentProject.liveLink && currentProject.liveLink !== '#' ? 'btn-github-outline' : 'btn-live-preview'}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    GitHub Repository <span>↗</span>
                  </a>
                )}
              </div>
            </div>

            <div className="details-hero-right">
              <div className="meta-row">
                <span className="meta-label">Client</span>
                <span className="meta-value">{currentProject.client}</span>
              </div>
              <div className="meta-row">
                <span className="meta-label">Industry</span>
                <span className="meta-value">{currentProject.industry}</span>
              </div>
              <div className="meta-row">
                <span className="meta-label">Timeline</span>
                <span className="meta-value">{currentProject.timeline}</span>
              </div>
              <div className="meta-row">
                <span className="meta-label">Tech Stack</span>
                <div className="meta-tags">
                  {currentProject.tags && currentProject.tags.length > 0 ? (
                    currentProject.tags.slice(0, 6).map((tag) => (
                      <span key={tag} className="meta-tag-pill">{tag}</span>
                    ))
                  ) : (
                    <span className="meta-value">{currentProject.technologies}</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Subsections Grid */}
          <div className="details-sections-grid">
            <div className="details-sections-left">
              {/* Project Overview */}
              {currentProject.overview && (
                <div className="details-section">
                  <h2>Project Overview</h2>
                  {currentProject.overview.split('\n\n').map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                </div>
              )}

              {/* Your Role */}
              {currentProject.role && currentProject.role.length > 0 && (
                <div className="details-section">
                  <h2>Your Role</h2>
                  <ul>
                    {currentProject.role.map((r, idx) => (
                      <li key={idx}>{r}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Tech Stack Used */}
              {currentProject.techStack && currentProject.techStack.length > 0 && (
                <div className="details-section">
                  <h2>Tech Stack Used</h2>
                  <ul>
                    {currentProject.techStack.map((tech, idx) => (
                      <li key={idx}>
                        <strong>{tech.label}:</strong> {tech.value}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Key Features */}
              {currentProject.features && currentProject.features.length > 0 && (
                <div className="details-section">
                  <h2>Key Features</h2>
                  <ul>
                    {currentProject.features.map((f, idx) => (
                      <li key={idx}>{f}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Research Datasets */}
              {currentProject.researchDatasets && currentProject.researchDatasets.length > 0 && (
                <div className="details-section">
                  <h2>Research Datasets</h2>
                  <div className="research-datasets-grid">
                    {currentProject.researchDatasets.map((d, idx) => (
                      <div className="research-dataset-card" key={idx}>
                        <span className="research-dataset-name">{d.dataset}</span>
                        <span className="research-dataset-count">{d.records}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Experimental Results */}
              {currentProject.experimentalResults && currentProject.experimentalResults.length > 0 && (
                <div className="details-section">
                  <h2>Experimental Results</h2>
                  <div className="research-results-table">
                    {currentProject.experimentalResults.map((item, idx) => (
                      <div className="research-result-row" key={idx}>
                        <span className="research-result-label">{item.evaluation}</span>
                        <span className={`research-result-value ${item.highlight === 'warn' ? 'is-highlight' : ''}`}>
                          {item.result}
                        </span>
                      </div>
                    ))}
                  </div>
                  {currentProject.experimentalNote && (
                    <p className="research-note">{currentProject.experimentalNote}</p>
                  )}
                </div>
              )}

              {/* Research Contribution */}
              {currentProject.researchContribution && (
                <div className="details-section">
                  <h2>Research Contribution</h2>
                  <div className="research-contribution-box">
                    <p>{currentProject.researchContribution}</p>
                  </div>
                </div>
              )}

              {/* Code Structure */}
              {(currentProject.structure || (currentProject.structureBullets && currentProject.structureBullets.length > 0)) && (
                <div className="details-section">
                  <h2>Code Structure & Architecture</h2>
                  {currentProject.structure && (
                    <div className="code-editor-box">
                      <div className="code-editor-header">
                        <div className="code-editor-buttons">
                          <span className="code-editor-dot dot-red" />
                          <span className="code-editor-dot dot-yellow" />
                          <span className="code-editor-dot dot-green" />
                        </div>
                        <div className="code-editor-title">bash</div>
                      </div>
                      <div className="code-editor-body">
                        {currentProject.structure}
                      </div>
                    </div>
                  )}
                  {currentProject.structureBullets && currentProject.structureBullets.length > 0 && (
                    <ul>
                      {currentProject.structureBullets.map((b, idx) => (
                        <li key={idx}>{b}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {/* Challenges & Solutions */}
              {currentProject.challenges && currentProject.challenges.length > 0 && (
                <div className="details-section">
                  <h2>Challenges & Solutions</h2>
                  <div className="challenges-list">
                    {currentProject.challenges.map((c, idx) => (
                      <div className="challenge-item" key={idx}>
                        <strong>Challenge: {c.challenge}</strong>
                        <span>Solution: {c.solution}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* More Projects Section */}
          {otherProjects && otherProjects.length > 0 && (
            <div className="more-projects-section">
              <h2 className="more-projects-title">More Projects</h2>
              <div className="projects-grid-2col">
                {otherProjects.map(p => (
                  <ProjectCard key={p._id || p.id} project={p} onSelect={setActiveProjectId} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {toast && (
        <div className={`custom-toast ${toast.type} ${showToastClass ? 'reveal-toast' : ''}`}>
          <div className="toast-content">
            {toast.type === 'success' ? (
              <svg className="toast-icon success" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
            ) : toast.type === 'error' ? (
              <svg className="toast-icon error" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
              </svg>
            ) : (
              <svg className="toast-icon info" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="16" x2="12" y2="12"></line>
                <line x1="12" y1="8" x2="12.01" y2="8"></line>
              </svg>
            )}
            <span className="toast-message">{toast.message}</span>
          </div>
          <button className="toast-close" onClick={closeToast}>×</button>
        </div>
      )}
    </div>
  )
}
