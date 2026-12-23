import { AnimatePresence, motion as Motion } from 'framer-motion'
import { useState } from 'react'
import { ARTWORK_BY_ID } from '../../data/galleryLayout.js'
import { PROFILE, PROJECTS, SKILL_GROUPS } from '../../data/portfolioData.js'
import { useExperience } from '../../state/experienceContext.js'

function PanelShell({ eyebrow, title, subtitle, accent, onClose, onHover, footer, children }) {
  return (
    <Motion.aside
      data-no-look
      aria-label={title}
      onPointerEnter={() => onHover(true)}
      onPointerLeave={() => onHover(false)}
      className="pointer-events-auto absolute flex flex-col overflow-hidden rounded-2xl border border-stone-700/55 bg-[#0c0e14]/92 shadow-[0_24px_80px_rgba(0,0,0,0.75)] backdrop-blur-xl max-sm:right-3 max-sm:bottom-3 max-sm:left-3 max-sm:max-h-[44dvh] sm:top-20 sm:right-5 sm:bottom-24 sm:w-[min(470px,calc(100vw-2.5rem))]"
      initial={{ opacity: 0, x: 28, scale: 0.985 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 18, transition: { duration: 0.16 } }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
    >
      <div
        className="h-0.5 w-full shrink-0"
        style={{ background: `linear-gradient(90deg, ${accent}, transparent)` }}
      />
      <div className="flex shrink-0 items-start justify-between gap-4 border-b border-stone-800 px-5 py-4">
        <div className="min-w-0">
          <div
            className="font-mono text-[11px] font-medium tracking-[0.18em] uppercase"
            style={{ color: accent }}
          >
            {eyebrow}
          </div>
          <h2 className="mt-1 font-serif text-xl font-semibold text-stone-100">{title}</h2>
          {subtitle ? <p className="mt-0.5 text-xs text-stone-400">{subtitle}</p> : null}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="shrink-0 cursor-pointer rounded-lg border border-stone-700/70 bg-stone-900/90 px-3 py-1.5 font-mono text-xs font-medium text-stone-200 transition hover:border-amber-200/40 hover:bg-stone-800"
        >
          Close [Esc]
        </button>
      </div>
      <div className="portfolio-scroll min-h-0 flex-1 overflow-y-auto px-5 py-4 text-sm leading-relaxed text-stone-300">
        {children}
      </div>
      {footer ? (
        <div className="shrink-0 border-t border-stone-800 bg-[#090b10]/70 px-5 py-3">{footer}</div>
      ) : null}
    </Motion.aside>
  )
}

function ExternalLink({ href, children, primary = false }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={
        primary
          ? 'rounded-lg border border-[#c8a464]/55 bg-[#1a1610] px-3 py-1.5 font-mono text-xs font-medium text-[#ebd4a4] transition hover:border-[#c8a464] hover:bg-[#241e14]'
          : 'rounded-lg border border-stone-700 bg-stone-900 px-3 py-1.5 font-mono text-xs font-medium text-stone-200 transition hover:border-stone-500 hover:bg-stone-800'
      }
    >
      {children} ↗
    </a>
  )
}

function ProjectDetail({ project }) {
  return (
    <div>
      <span
        className="inline-block rounded-md border border-stone-700/70 bg-stone-900 px-2.5 py-0.5 font-mono text-[10px] font-medium tracking-wider uppercase"
        style={{ color: project.accent }}
      >
        {project.category} · {project.year}
      </span>
      <p className="mt-3 text-sm text-stone-200">{project.summary}</p>

      <div className="mt-4 font-mono text-[10px] tracking-[0.16em] text-stone-500 uppercase">
        Under the hood
      </div>
      <ul className="mt-2 space-y-2.5 text-xs leading-relaxed text-stone-300/90">
        {project.highlights.map((item) => (
          <li key={item} className="flex gap-2.5">
            <span
              className="mt-1.5 h-1.5 w-1.5 shrink-0 rotate-45"
              style={{ backgroundColor: project.accent }}
            />
            <span>{item}</span>
          </li>
        ))}
      </ul>

      <div className="mt-4 font-mono text-[10px] tracking-[0.16em] text-stone-500 uppercase">
        Stack
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {project.stack.map((tech) => (
          <span
            key={tech}
            className="rounded-md border border-stone-800 bg-stone-900/90 px-2.5 py-1 font-mono text-[11px] text-stone-300"
          >
            {tech}
          </span>
        ))}
      </div>

      <div className="mt-5 font-mono text-[10px] tracking-[0.16em] text-stone-500 uppercase">
        Links
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        <ExternalLink href={project.repoUrl} primary>
          {project.repoLabel}
        </ExternalLink>
        {project.secondaryUrl ? (
          <ExternalLink href={project.secondaryUrl}>{project.secondaryLabel}</ExternalLink>
        ) : null}
        <ExternalLink href={PROFILE.links.githubPrimary}>@{PROFILE.handle}</ExternalLink>
      </div>
    </div>
  )
}

function ProjectFooter({ projectIndex }) {
  const { visitArtwork } = useExperience()
  const prev = PROJECTS[projectIndex - 1]
  const next = PROJECTS[projectIndex + 1]
  const btn =
    'cursor-pointer rounded-lg border border-stone-700/70 bg-stone-900/80 px-3 py-1.5 text-xs font-medium text-stone-200 transition hover:border-stone-500 hover:bg-stone-800 disabled:cursor-default disabled:opacity-30 disabled:hover:border-stone-700/70 disabled:hover:bg-stone-900/80'
  return (
    <div className="flex items-center justify-between gap-2">
      <button type="button" disabled={!prev} onClick={() => prev && visitArtwork(prev.id)} className={btn}>
        ← {prev ? prev.title.split(' (')[0] : 'Start'}
      </button>
      <span className="font-mono text-[11px] text-stone-500">
        {projectIndex + 1} / {PROJECTS.length}
      </span>
      <button type="button" disabled={!next} onClick={() => next && visitArtwork(next.id)} className={btn}>
        {next ? next.title.split(' (')[0] : 'End'} →
      </button>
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

      <div className="grid gap-3">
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
    <div className="grid gap-3">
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
    <div className="grid gap-4">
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

const ABOUT_META = {
  eyebrow: 'Engineer Profile',
  title: PROFILE.name,
  subtitle: PROFILE.institution,
}
const SKILLS_META = {
  eyebrow: 'Technical Stack',
  title: 'Skills & Tooling',
  subtitle: 'Low-level systems, hardware security, 3D engines & full-stack tooling',
}
const CONTACT_META = {
  eyebrow: 'Get in Touch',
  title: 'Contact & Repositories',
  subtitle: PROFILE.location,
}

function describe(art) {
  if (art.kind === 'project') {
    const project = PROJECTS[art.projectIndex]
    return {
      eyebrow: `Project ${String(art.projectIndex + 1).padStart(2, '0')} / ${String(PROJECTS.length).padStart(2, '0')}`,
      title: project.title,
      subtitle: project.subtitle,
      accent: project.accent,
      body: <ProjectDetail project={project} />,
      footer: <ProjectFooter projectIndex={art.projectIndex} />,
    }
  }
  if (art.kind === 'about') return { ...ABOUT_META, accent: art.accent, body: <AboutPanel /> }
  if (art.kind === 'skills') return { ...SKILLS_META, accent: art.accent, body: <SkillsPanel /> }
  return { ...CONTACT_META, accent: art.accent, body: <ContactPanel /> }
}

/** Detail card that pops up beside the painting the visitor is looking at. */
export default function PortfolioOverlay() {
  const { activePanel, dismissPanel, phase, panelHoverRef } = useExperience()

  const art = activePanel ? ARTWORK_BY_ID[activePanel] : null
  const open = phase === 'inside' && !!art
  const view = open ? describe(art) : null

  return (
    <div className="pointer-events-none absolute inset-0 z-40">
      <AnimatePresence mode="wait">
        {view ? (
          <PanelShell
            key={art.id}
            eyebrow={view.eyebrow}
            title={view.title}
            subtitle={view.subtitle}
            accent={view.accent}
            footer={view.footer}
            onClose={dismissPanel}
            onHover={(hovering) => {
              panelHoverRef.current = hovering
            }}
          >
            {view.body}
          </PanelShell>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
