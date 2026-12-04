import { AnimatePresence, motion as Motion } from 'framer-motion'
import { useState } from 'react'
import { PROFILE, PROJECTS, SKILL_GROUPS } from '../../data/portfolioData.js'
import { useExperience } from '../../state/experienceContext.js'

function PanelShell({ eyebrow, title, subtitle, onClose, children }) {
  return (
    <Motion.div
      className="pointer-events-auto flex max-h-[80dvh] w-[min(900px,94vw)] flex-col overflow-hidden rounded-2xl border border-stone-700/55 bg-[#0c0e14]/92 backdrop-blur-xl shadow-[0_24px_80px_rgba(0,0,0,0.75)]"
      initial={{ opacity: 0, y: 18, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 10, scale: 0.98, transition: { duration: 0.16 } }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="flex items-start justify-between gap-4 border-b border-stone-800 px-6 py-5">
        <div>
          <div className="font-mono text-[11px] font-medium tracking-[0.18em] text-[#c8a464] uppercase">
            {eyebrow}
          </div>
          <h2 className="mt-1 font-serif text-xl font-semibold text-stone-100 sm:text-2xl">
            {title}
          </h2>
          {subtitle ? (
            <p className="mt-0.5 text-xs text-stone-400 sm:text-sm">{subtitle}</p>
          ) : null}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="cursor-pointer rounded-lg border border-stone-700/70 bg-stone-900/90 px-3.5 py-1.5 font-mono text-xs font-medium text-stone-200 transition hover:border-amber-200/40 hover:bg-stone-800"
        >
          Close [Esc]
        </button>
      </div>
      <div className="portfolio-scroll overflow-y-auto px-6 py-5 text-sm leading-relaxed text-stone-300">
        {children}
      </div>
    </Motion.div>
  )
}

function ProjectsPanel() {
  const [selectedId, setSelectedId] = useState(PROJECTS[0].id)
  const selected = PROJECTS.find((p) => p.id === selectedId) || PROJECTS[0]

  return (
    <div className="grid gap-5 lg:grid-cols-[270px_1fr]">
      {/* Project Selector List */}
      <div className="portfolio-scroll flex flex-col gap-2 lg:max-h-[54dvh] lg:overflow-y-auto lg:pr-1">
        {PROJECTS.map((project, idx) => {
          const active = project.id === selected.id
          return (
            <button
              key={project.id}
              type="button"
              onClick={() => setSelectedId(project.id)}
              className={`cursor-pointer rounded-xl border p-3.5 text-left transition ${
                active
                  ? 'border-[#c8a464]/60 bg-[#171512]'
                  : 'border-stone-800/90 bg-stone-950/50 hover:border-stone-700 hover:bg-stone-900/60'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-stone-100">{project.title}</span>
                <span className="font-mono text-[10px] text-stone-500">
                  0{idx + 1}
                </span>
              </div>
              <div className="mt-1 text-[11px] text-stone-400">
                {project.category} • {project.year}
              </div>
            </button>
          )
        })}
      </div>

      {/* Selected Project Detail */}
      <div className="rounded-xl border border-stone-800 bg-stone-950/60 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span
              className="inline-block rounded-md border border-stone-700/70 bg-stone-900 px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider"
              style={{ color: selected.accent }}
            >
              {selected.category}
            </span>
            <h3 className="mt-2 font-serif text-lg font-semibold text-stone-100">
              {selected.title}
            </h3>
            <p className="text-xs text-stone-400">{selected.subtitle}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a
              href={selected.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="rounded-lg border border-[#c8a464]/50 bg-[#1a1610] px-3 py-1.5 font-mono text-xs font-medium text-[#ebd4a4] transition hover:border-[#c8a464] hover:bg-[#241e14]"
            >
              {selected.repoLabel} ↗
            </a>
            {selected.secondaryUrl ? (
              <a
                href={selected.secondaryUrl}
                target="_blank"
                rel="noreferrer"
                className="rounded-lg border border-stone-700 bg-stone-900 px-3 py-1.5 font-mono text-xs font-medium text-stone-200 transition hover:border-stone-500 hover:bg-stone-800"
              >
                {selected.secondaryLabel} ↗
              </a>
            ) : null}
          </div>
        </div>

        <p className="mt-4 text-sm text-stone-300">{selected.summary}</p>

        <ul className="mt-4 space-y-2 text-xs leading-relaxed text-stone-300/90 sm:text-sm">
          {selected.highlights.map((item, idx) => (
            <li key={idx} className="flex gap-2.5">
              <span
                className="mt-2 h-1.5 w-1.5 shrink-0 rotate-45"
                style={{ backgroundColor: selected.accent }}
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <div className="mt-5 flex flex-wrap gap-1.5">
          {selected.stack.map((tech) => (
            <span
              key={tech}
              className="rounded-md border border-stone-800 bg-stone-900/90 px-2.5 py-1 font-mono text-[11px] text-stone-300"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

function AboutPanel() {
  return (
    <div className="space-y-5">
      <div className="space-y-3 text-sm leading-relaxed text-stone-300">
        {PROFILE.bio.map((paragraph, idx) => (
          <p key={idx}>{paragraph}</p>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {PROFILE.highlights.map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-stone-800 bg-stone-950/60 p-4"
          >
            <div className="font-mono text-[11px] font-medium tracking-wider text-[#c8a464] uppercase">
              {item.label}
            </div>
            <div className="mt-1 font-medium text-stone-100">{item.value}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

function SkillsPanel() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {SKILL_GROUPS.map((group) => (
        <div
          key={group.title}
          className="rounded-xl border border-stone-800 bg-stone-950/60 p-4"
        >
          <div className="flex items-center gap-2">
            <span
              className="h-2 w-2 rotate-45"
              style={{ backgroundColor: group.accent }}
            />
            <h3 className="font-medium text-stone-100">{group.title}</h3>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {group.skills.map((skill) => (
              <span
                key={skill}
                className="rounded-md border border-stone-800 bg-stone-900/90 px-2.5 py-1 font-mono text-xs text-stone-300"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

function ContactPanel() {
  const [copied, setCopied] = useState(false)
  const [message, setMessage] = useState('')

  const handleCopy = () => {
    const text = message.trim()
      ? `Hi ${PROFILE.name}, ${message.trim()}`
      : PROFILE.links.email || PROFILE.links.githubPrimary
    navigator.clipboard?.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <div className="space-y-3">
        <div className="rounded-xl border border-stone-800 bg-stone-950/60 p-4">
          <div className="font-mono text-[11px] font-medium tracking-wider text-[#c8a464] uppercase">
            Channels & Repositories
          </div>
          <div className="mt-2.5 flex flex-col gap-2">
            <a
              href={PROFILE.links.githubPrimary}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between rounded-lg border border-stone-800 bg-stone-900/70 px-3 py-2 text-xs font-medium text-stone-200 transition hover:border-stone-600 hover:bg-stone-800"
            >
              <span>GitHub (@{PROFILE.handle})</span>
              <span className="font-mono text-stone-400">↗</span>
            </a>
            <a
              href={PROFILE.links.linkedin}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between rounded-lg border border-stone-800 bg-stone-900/70 px-3 py-2 text-xs font-medium text-stone-200 transition hover:border-stone-600 hover:bg-stone-800"
            >
              <span>LinkedIn — {PROFILE.name}</span>
              <span className="font-mono text-stone-400">↗</span>
            </a>
            <a
              href={PROFILE.links.twitter}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between rounded-lg border border-stone-800 bg-stone-900/70 px-3 py-2 text-xs font-medium text-stone-200 transition hover:border-stone-600 hover:bg-stone-800"
            >
              <span>X / Twitter (@aethele87)</span>
              <span className="font-mono text-stone-400">↗</span>
            </a>
            <a
              href={PROFILE.links.portfolioRepo}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between rounded-lg border border-stone-800 bg-stone-900/70 px-3 py-2 text-xs font-medium text-stone-200 transition hover:border-stone-600 hover:bg-stone-800"
            >
              <span>Portfolio Source Repo</span>
              <span className="font-mono text-stone-400">↗</span>
            </a>
          </div>
        </div>

        <div className="rounded-xl border border-stone-800 bg-stone-950/60 p-4 text-xs text-stone-400">
          <div className="font-medium text-stone-100">{PROFILE.institution}</div>
          <div className="mt-1">{PROFILE.location}</div>
          {PROFILE.links.email ? (
            <div className="mt-2 font-mono">
              <a
                href={`mailto:${PROFILE.links.email}`}
                className="text-[#d6b372] hover:underline"
              >
                {PROFILE.links.email}
              </a>
            </div>
          ) : null}
        </div>
      </div>

      <div className="rounded-xl border border-stone-800 bg-stone-950/60 p-4">
        <div className="text-xs font-semibold text-stone-100">Quick Note</div>
        <p className="mt-1 text-xs text-stone-400">
          Draft a note to open in your email client or copy directly to your clipboard.
        </p>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={5}
          placeholder="Let's collaborate on an embedded systems, 3D graphics, or security project..."
          className="mt-3 w-full resize-none rounded-lg border border-stone-800 bg-stone-900/90 p-3 text-xs text-stone-100 placeholder-stone-500 focus:border-[#c8a464]/60 focus:outline-none"
        />
        <div className="mt-3 flex flex-wrap gap-2">
          {PROFILE.links.email ? (
            <a
              href={`mailto:${PROFILE.links.email}?subject=Portfolio%20Inquiry&body=${encodeURIComponent(message)}`}
              className="rounded-lg border border-[#c8a464]/50 bg-[#1a1610] px-4 py-1.5 text-xs font-medium text-[#ebd4a4] transition hover:border-[#c8a464] hover:bg-[#241e14]"
            >
              Open Email
            </a>
          ) : null}
          <button
            type="button"
            onClick={handleCopy}
            className="cursor-pointer rounded-lg border border-stone-700 bg-stone-900 px-4 py-1.5 text-xs font-medium text-stone-200 transition hover:bg-stone-800"
          >
            {copied ? 'Copied!' : message.trim() ? 'Copy Note' : 'Copy Email'}
          </button>
        </div>
      </div>
    </div>
  )
}

const PANEL_META = {
  projects: {
    eyebrow: 'Selected Engineering Work',
    title: 'Flagship Projects',
    subtitle: 'QNX 8.0 RTOS, Rust/C++20 3D engines, P-384 Java Card RFID, NASA SPHEREx, and RE tooling',
  },
  about: {
    eyebrow: 'Engineer Profile',
    title: PROFILE.name,
    subtitle: PROFILE.institution,
  },
  skills: {
    eyebrow: 'Technical Stack',
    title: 'Skills & Tooling',
    subtitle: 'Low-level systems & reverse engineering paired with 3D graphics and full-stack architecture',
  },
  contact: {
    eyebrow: 'Get in Touch',
    title: 'Contact & Repositories',
    subtitle: PROFILE.location,
  },
}

export default function PortfolioOverlay() {
  const { activePanel, setActivePanel, phase } = useExperience()

  const open = phase === 'inside' && !!activePanel && !!PANEL_META[activePanel]
  const meta = activePanel ? PANEL_META[activePanel] : null

  return (
    <div className="pointer-events-none absolute inset-0 z-40 grid place-items-center p-4">
      <AnimatePresence>
        {open && meta ? (
          <PanelShell
            key={activePanel}
            eyebrow={meta.eyebrow}
            title={meta.title}
            subtitle={meta.subtitle}
            onClose={() => setActivePanel(null)}
          >
            {activePanel === 'projects' ? <ProjectsPanel /> : null}
            {activePanel === 'about' ? <AboutPanel /> : null}
            {activePanel === 'skills' ? <SkillsPanel /> : null}
            {activePanel === 'contact' ? <ContactPanel /> : null}
          </PanelShell>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
