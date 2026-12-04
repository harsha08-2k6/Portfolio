import { useState, useEffect } from 'react'
import { client } from '../client'
import Skiper80Showcase from './Skiper80Showcase'

export function ProjectCard({ project, onSelect }) {
  // Handle both Sanity tags and local tech arrays
  const techTags = project.tags || project.tech || [];
  const categoryLabel = project.industry || project.client || 'Project';

  return (
    <div className="proj-card-new" onClick={() => onSelect(project._id || project.id)} data-cursor="expand">
      <div className="proj-card-new-top">
        <span className="proj-card-new-kicker">// {categoryLabel}</span>
        <span className="proj-card-new-arrow" aria-hidden="true">↗</span>
      </div>
      <div className="proj-card-new-body">
        <h3 className="proj-card-new-title">{project.title}</h3>
        <p className="proj-card-new-desc">{project.description || project.overview}</p>
      </div>
      <div className="proj-card-new-tags">
        {techTags.slice(0, 5).map(t => (
          <span className="tech-pill" key={t}>{t}</span>
        ))}
      </div>
    </div>
  )
}

export default function Projects({ setActiveProjectId, setShowAllProjects }) {
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    // Fetch projects from Sanity ordered oldest-first so the 3 featured projects stay pinned on the homepage
    client.fetch('*[_type == "project"] | order(_createdAt asc)')
      .then((data) => {
        if (data) setProjects(data);
      })
      .catch((err) => {
        console.error("Sanity fetch error:", err);
      });
  }, []);

  return (
    <section className="projects" id="projects">
      <div className="section-inner">
        <div className="projects-header-grid">
          <div className="projects-header-left slash-reveal reveal-left">
            <span className="slash-prefix">//</span>
            <span className="reveal-text-wrap">
              <span className="reveal-text-content">Explore Work</span>
            </span>
          </div>
          <div className="projects-header-right reveal-up">
            <h2>A Showcase of My<br />Latest Projects</h2>
          </div>
        </div>

        <div className="projects-divider reveal-left">
          &lt;/
          <span className="projects-divider-line" />
          &gt;
        </div>

        <Skiper80Showcase
          projects={projects.slice(0, 3)}
          onSelect={setActiveProjectId}
        />

        <div className="projects-more-btn-wrap reveal-left visible">
          <button 
            className="btn-more-projects"
            onClick={() => setShowAllProjects(true)}
          >
            More Projects ↗
          </button>
        </div>
      </div>
    </section>
  )
}
