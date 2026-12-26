import { Component } from 'react'
import { PROFILE, PROJECTS } from '../../data/portfolioData.js'

/** If 3D cannot run on a device, the work is still readable. */
export default class SceneError extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <main className="portfolio-scroll absolute inset-0 z-[60] overflow-y-auto bg-[#120b07] p-6 text-stone-200">
        <div className="mx-auto max-w-2xl">
          <h1 className="font-serif text-3xl font-bold">{PROFILE.name}</h1>
          <p className="mt-1 text-stone-400">{PROFILE.role}</p>
          <p className="mt-4 text-sm text-[#e8c277]">
            The 3D castle could not start on this device. Here is the work itself.
          </p>
          <ul className="mt-6 space-y-5">
            {PROJECTS.map((p) => (
              <li key={p.id}>
                <a className="font-serif text-lg text-[#e8c277] underline" href={p.repoUrl}>
                  {p.title}
                </a>
                <p className="text-sm text-stone-300">{p.summary}</p>
              </li>
            ))}
          </ul>
          <p className="mt-8 text-sm">
            <a className="underline" href={`mailto:${PROFILE.links.email}`}>{PROFILE.links.email}</a>
            {' · '}
            <a className="underline" href={PROFILE.links.githubPrimary}>GitHub</a>
            {' · '}
            <a className="underline" href={PROFILE.links.linkedin}>LinkedIn</a>
          </p>
        </div>
      </main>
    )
  }
}
