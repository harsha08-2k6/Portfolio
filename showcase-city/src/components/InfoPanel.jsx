import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  ExternalLink,
  Github,
  MapPin,
  Mail,
  Linkedin,
  Globe,
  CheckCircle2,
  Sparkles,
  GraduationCap,
  Code2,
  Radio,
  Trophy,
  FolderGit2,
} from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import CitySkillIcon from './CitySkillIcon';

const TYPE_META = {
  project: { label: 'Project', icon: FolderGit2 },
  skills: { label: 'Skills & Labs', icon: Code2 },
  education: { label: 'Education', icon: GraduationCap },
  leadership: { label: 'Leadership', icon: Radio },
  achievements: { label: 'Milestones', icon: Trophy },
};

function formatDetailKey(key) {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (s) => s.toUpperCase());
}

export default function InfoPanel({
  selectedLocation,
  activeModal,
  onSelectLocation,
  onClose,
  projects = [],
}) {
  const isOpen = Boolean(selectedLocation || activeModal);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.aside
          key={selectedLocation?.id || activeModal}
          initial={{ opacity: 0, x: 24, scale: 0.98 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: 24, scale: 0.98 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="fixed z-[60] inset-x-3 bottom-20 max-h-[68vh] sm:inset-x-auto sm:right-5 sm:top-20 sm:bottom-24 sm:max-h-none sm:w-[400px] flex flex-col rounded-2xl border border-[#cfe3da]/20 bg-[#0d261c]/90 text-[#eef6f2] shadow-2xl shadow-black/60 backdrop-blur-xl overflow-hidden"
          role="dialog"
          aria-label={selectedLocation?.title || activeModal}
        >
          {selectedLocation ? (
            <LocationContent location={selectedLocation} onClose={onClose} />
          ) : activeModal === 'about' ? (
            <AboutContent onClose={onClose} />
          ) : activeModal === 'contact' ? (
            <ContactContent onClose={onClose} />
          ) : activeModal === 'projects' ? (
            <ProjectsDirectoryContent
              projects={projects}
              onSelectLocation={onSelectLocation}
              onClose={onClose}
            />
          ) : null}
        </motion.aside>
      )}
    </AnimatePresence>
  );
}

function PanelHeader({ badge, accentColor = '#7ee8c7', title, subtitle, domain, onClose, Icon }) {
  return (
    <div className="relative border-b border-[#cfe3da]/15 px-5 pt-4 pb-3.5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="mb-1.5 flex items-center gap-2">
            <span
              className="inline-flex items-center gap-1.5 rounded-full border border-[#cfe3da]/15 bg-[#062B20]/80 px-2.5 py-0.5 text-[11px] font-medium tracking-wide text-[#cfe3da]"
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: accentColor }}
              />
              {Icon && <Icon className="h-3 w-3 text-[#cfe3da]/80" />}
              {badge}
            </span>
          </div>
          <h2 className="truncate text-lg font-semibold tracking-tight text-[#eef6f2]">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-0.5 text-xs text-[#cfe3da]/80">{subtitle}</p>
          )}
          {domain && (
            <p className="mt-1 truncate font-mono text-[11px] text-[#7ee8c7]/80">
              {domain}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="shrink-0 rounded-lg border border-[#cfe3da]/15 bg-[#062B20]/70 p-1.5 text-[#cfe3da]/80 transition-colors hover:border-[#cfe3da]/40 hover:bg-[#123829] hover:text-[#eef6f2]"
          aria-label="Close panel and return to overview"
          title="Close (Esc)"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

function LocationContent({ location, onClose }) {
  const meta = TYPE_META[location.type] || TYPE_META.project;
  const detailEntries = location.details ? Object.entries(location.details) : [];

  return (
    <>
      <PanelHeader
        badge={meta.label}
        accentColor={location.accentColor}
        title={location.title}
        subtitle={location.subtitle}
        domain={location.domain}
        Icon={meta.icon}
        onClose={onClose}
      />

      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
        <p className="text-sm leading-relaxed text-[#dcebe4]/90">
          {location.description}
        </p>

        {detailEntries.length > 0 && (
          <div className="grid grid-cols-2 gap-2">
            {detailEntries.map(([key, value]) => (
              <div
                key={key}
                className="rounded-xl border border-[#cfe3da]/10 bg-[#062B20]/60 px-3 py-2"
              >
                <div className="text-[10px] uppercase tracking-wider text-[#cfe3da]/60">
                  {formatDetailKey(key)}
                </div>
                <div className="mt-0.5 text-xs font-medium text-[#eef6f2] break-words">
                  {String(value)}
                </div>
              </div>
            ))}
          </div>
        )}

        {location.skillCategories?.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#cfe3da]/70">
              Skill Categories &amp; Stack
            </h3>
            <div className="space-y-2.5">
              {location.skillCategories.map((cat) => (
                <div
                  key={cat.title}
                  className="rounded-xl border border-[#cfe3da]/12 bg-[#062B20]/55 p-3"
                >
                  <div className="mb-1 flex items-center gap-2">
                    <span
                      className="h-2 w-2 rounded-full shrink-0"
                      style={{ backgroundColor: cat.color || location.accentColor || '#7ee8c7' }}
                    />
                    <span className="text-xs font-semibold text-[#eef6f2]">
                      {cat.title}
                    </span>
                  </div>
                  {cat.description && (
                    <p className="mb-2.5 text-[11px] leading-relaxed text-[#cfe3da]/75">
                      {cat.description}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-1.5">
                    {cat.items.map((item) => (
                      <span
                        key={item}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#cfe3da]/15 bg-[#0d261c]/85 px-2.5 py-1 text-[11px] font-medium text-[#dcebe4] transition-all duration-150 hover:-translate-y-0.5 hover:border-[#7ee8c7]/45 hover:bg-[#123829] hover:text-[#eef6f2]"
                      >
                        <CitySkillIcon name={item} />
                        <span>{item}</span>
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {location.features?.length > 0 && (
          <div>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#cfe3da]/70">
              Highlights &amp; Capabilities
            </h3>
            <ul className="space-y-2">
              {location.features.map((feat, idx) => (
                <li key={idx} className="flex items-start gap-2 text-xs leading-relaxed text-[#dcebe4]/90">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#7ee8c7]" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {!location.skillCategories?.length && location.technologies?.length > 0 && (
          <div>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#cfe3da]/70">
              Tech Stack &amp; Tools
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {location.technologies.map((tech) => (
                <span
                  key={tech}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#cfe3da]/15 bg-[#062B20]/70 px-2.5 py-1 text-[11px] font-medium text-[#cfe3da]"
                >
                  <CitySkillIcon name={tech} />
                  <span>{tech}</span>
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {(location.github || location.demo) && (
        <div className="flex items-center gap-2.5 border-t border-[#cfe3da]/15 bg-[#081c14]/70 px-5 py-3.5">
          {location.github && (
            <a
              href={location.github}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#cfe3da]/20 bg-[#0d261c] px-3.5 py-2 text-xs font-medium text-[#eef6f2] transition-colors hover:border-[#7ee8c7]/50 hover:bg-[#133628]"
            >
              <Github className="h-3.5 w-3.5" />
              <span>GitHub</span>
            </a>
          )}
          {location.demo && (
            <a
              href={location.demo}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#7ee8c7] px-3.5 py-2 text-xs font-semibold text-[#041810] transition-colors hover:bg-[#a2f2d8]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>{location.type === 'leadership' ? 'KL Forge Team' : 'Live Demo'}</span>
            </a>
          )}
        </div>
      )}
    </>
  );
}

function AboutContent({ onClose }) {
  return (
    <>
      <PanelHeader
        badge="Profile"
        accentColor="#84cc16"
        title={PROFILE.shortName}
        subtitle={PROFILE.title}
        domain={`github.com/${PROFILE.handle}`}
        Icon={Sparkles}
        onClose={onClose}
      />
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
        <div className="flex items-center gap-2 text-xs text-[#cfe3da]/85">
          <MapPin className="h-3.5 w-3.5 text-[#7ee8c7]" />
          <span>{PROFILE.location}</span>
        </div>

        <div className="rounded-xl border border-[#cfe3da]/15 bg-[#062B20]/65 p-3.5 space-y-1.5">
          <div className="text-[11px] uppercase tracking-wider text-[#7ee8c7]">
            Education
          </div>
          <div className="text-sm font-medium text-[#eef6f2]">
            {PROFILE.university}
          </div>
          <div className="text-xs text-[#cfe3da]/85">{PROFILE.degree}</div>
          <div className="pt-1 flex items-center gap-3 text-xs text-[#eef6f2]">
            <span className="rounded-md bg-[#0d261c] px-2 py-0.5 border border-[#cfe3da]/15">
              {PROFILE.academicYear}
            </span>
            <span className="rounded-md bg-[#0d261c] px-2 py-0.5 border border-[#cfe3da]/15">
              CGPA: {PROFILE.cgpa}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-[#cfe3da]/15 bg-[#062B20]/65 p-3.5 space-y-1">
          <div className="text-[11px] uppercase tracking-wider text-[#ec4899]">
            Leadership
          </div>
          <div className="text-sm font-medium text-[#eef6f2]">
            {PROFILE.leadership.role} · {PROFILE.leadership.organization}
          </div>
          <div className="text-xs text-[#cfe3da]/80">
            Member ID: {PROFILE.leadership.memberId}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl border border-[#cfe3da]/10 bg-[#062B20]/60 py-2.5">
            <div className="text-base font-semibold text-[#eef6f2]">
              {PROFILE.stats.publicRepos}
            </div>
            <div className="text-[10px] text-[#cfe3da]/70">Public Repos</div>
          </div>
          <div className="rounded-xl border border-[#cfe3da]/10 bg-[#062B20]/60 py-2.5">
            <div className="text-base font-semibold text-[#eef6f2]">
              {PROFILE.stats.yearlyCommits}
            </div>
            <div className="text-[10px] text-[#cfe3da]/70">Yearly Commits</div>
          </div>
          <div className="rounded-xl border border-[#cfe3da]/10 bg-[#062B20]/60 py-2.5">
            <div className="text-base font-semibold text-[#eef6f2]">
              {PROFILE.stats.cgpa}
            </div>
            <div className="text-[10px] text-[#cfe3da]/70">CGPA</div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2.5 border-t border-[#cfe3da]/15 bg-[#081c14]/70 px-5 py-3.5">
        <a
          href={PROFILE.links.github}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#cfe3da]/20 bg-[#0d261c] px-3 py-2 text-xs font-medium text-[#eef6f2] transition-colors hover:border-[#7ee8c7]/50"
        >
          <Github className="h-3.5 w-3.5" />
          <span>GitHub</span>
        </a>
        <a
          href={PROFILE.links.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#7ee8c7] px-3 py-2 text-xs font-semibold text-[#041810] transition-colors hover:bg-[#a2f2d8]"
        >
          <Linkedin className="h-3.5 w-3.5" />
          <span>LinkedIn</span>
        </a>
      </div>
    </>
  );
}

function ContactContent({ onClose }) {
  const items = [
    {
      label: 'Email',
      value: PROFILE.email,
      href: `mailto:${PROFILE.email}`,
      icon: Mail,
    },
    {
      label: 'GitHub',
      value: `github.com/${PROFILE.handle}`,
      href: PROFILE.links.github,
      icon: Github,
    },
    {
      label: 'LinkedIn',
      value: 'in/siva-harsha-vardhan-reddy',
      href: PROFILE.links.linkedin,
      icon: Linkedin,
    },
    {
      label: 'Portfolio',
      value: 'sivaharshavardhanreddys-portfolio.vercel.app',
      href: PROFILE.links.portfolio,
      icon: Globe,
    },
    {
      label: 'KL Forge',
      value: 'klforge.in/team',
      href: PROFILE.links.klForge,
      icon: Radio,
    },
  ];

  return (
    <>
      <PanelHeader
        badge="Connect"
        accentColor="#00d2ff"
        title="Get in Touch"
        subtitle={`${PROFILE.shortName} · ${PROFILE.location}`}
        Icon={Mail}
        onClose={onClose}
      />
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-2.5">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <a
              key={item.label}
              href={item.href}
              target={item.label === 'Email' ? undefined : '_blank'}
              rel={item.label === 'Email' ? undefined : 'noopener noreferrer'}
              className="flex items-center justify-between rounded-xl border border-[#cfe3da]/15 bg-[#062B20]/65 px-3.5 py-3 transition-colors hover:border-[#7ee8c7]/50 hover:bg-[#103628]"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#cfe3da]/15 bg-[#0d261c]">
                  <Icon className="h-4 w-4 text-[#7ee8c7]" />
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] text-[#cfe3da]/70">{item.label}</div>
                  <div className="truncate text-xs font-medium text-[#eef6f2]">
                    {item.value}
                  </div>
                </div>
              </div>
              <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#cfe3da]/60" />
            </a>
          );
        })}
      </div>
    </>
  );
}

function ProjectsDirectoryContent({ projects, onSelectLocation, onClose }) {
  return (
    <>
      <PanelHeader
        badge="Engineering"
        accentColor="#00d2ff"
        title="Verified Projects"
        subtitle="Select a building to inspect & fly camera"
        Icon={FolderGit2}
        onClose={onClose}
      />
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-2.5">
        {projects.map((proj) => (
          <button
            key={proj.id}
            type="button"
            onClick={() => onSelectLocation(proj)}
            className="w-full text-left rounded-xl border border-[#cfe3da]/15 bg-[#062B20]/65 p-3 transition-colors hover:border-[#7ee8c7]/50 hover:bg-[#103628]"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: proj.accentColor }}
                />
                <span className="truncate text-sm font-semibold text-[#eef6f2]">
                  {proj.title}
                </span>
              </div>
              <span className="shrink-0 text-[10px] font-mono text-[#7ee8c7]/80">
                Inspect →
              </span>
            </div>
            <p className="mt-1 text-xs text-[#cfe3da]/80 line-clamp-2">
              {proj.subtitle}
            </p>
          </button>
        ))}
      </div>
    </>
  );
}
