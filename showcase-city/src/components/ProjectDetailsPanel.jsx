import { Github, Globe, X } from 'lucide-react';

export default function ProjectDetailsPanel({ project, onClose }) {
  if (!project) return null;

  return (
    <div className="bg-black/95 inset-0 overflow-y-auto fixed z-50">
      <div className="flex flex-col min-h-full">
        {/* Close button */}
        <div className="flex justify-end p-6">
          <button
            className="text-white hover:text-[#00d4ff] transition-colors"
            onClick={onClose}
            aria-label="Close project details"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Project content */}
        <div className="flex flex-col lg:flex-row px-6 pb-8 gap-6">
          {/* Image */}
          <div className="w-full lg:w-1/2">
            <img
              src={project.image}
              alt={project.title}
              className="w-full h-auto rounded-lg shadow-xl"
            />
          </div>

          {/* Details */}
          <div className="w-full lg:w-1/2 p-6">
            <h2 className="text-2xl font-bold text-white mb-4">{project.title}</h2>
            <p className="text-gray-400 mb-2">{project.subtitle}</p>
            <p className="text-gray-300 mb-6">{project.description}</p>

            <div className="flex flex-col lg:flex-row gap-4">
              <div className="w-full lg:w-1/2 mb-4 lg:mb-0">
                <h3 className="text-lg font-semibold text-white mb-2">Technologies</h3>
                <div className="flex flex-wrap gap-2">
                  {project.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="px-2 py-1 bg-[#00d4ff]/20 text-[#00d4ff] text-xs rounded-full"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="w-full lg:w-1/2">
                <h3 className="text-lg font-semibold text-white mb-2">Features</h3>
                <div className="flex flex-wrap gap-2">
                  {project.features.map((feature) => (
                    <span
                      key={feature}
                      className="px-2 py-1 bg-[#00d4ff]/10 text-[#00d4ff] text-xs rounded-full"
                    >
                      {feature}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-between">
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-white hover:text-[#00d4ff] transition-colors"
              >
                <Github className="w-4 h-4" /> GitHub
              </a>
              <a
                href={project.demo}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-white hover:text-[#00d4ff] transition-colors"
              >
                <Globe className="w-4 h-4" /> Live Demo
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
