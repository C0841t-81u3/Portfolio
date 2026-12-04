import { useEffect, useMemo, useRef } from 'react'
import { Howl, Howler } from 'howler'

function clamp01(v) {
  return Math.min(1, Math.max(0, v))
}

function isTabCurrentlyVisible() {
  if (typeof document === 'undefined') return true
  return document.visibilityState === 'visible' && !document.hidden
}

/**
 * Manages spatial castle and sanctuary soundscapes with strict tab-visibility gating.
 * Audio is muted, paused, and Web Audio context is suspended whenever the user leaves the tab.
 */
export default function useAudio({ muted } = {}) {
  const mutedRef = useRef(!!muted)
  const unlockedRef = useRef(false)
  const tabVisibleRef = useRef(isTabCurrentlyVisible())
  const desiredModeRef = useRef('outside') // 'outside' | 'transition' | 'inside'
  const pageHiddenRef = useRef(false)

  const sounds = useMemo(() => {
    const mk = (src, { loop = true, volume = 0.5 } = {}) =>
      new Howl({
        src: [src],
        loop,
        volume,
        preload: true,
        onloaderror: () => {},
        onplayerror: () => {},
      })

    return {
      outside: mk('/audio/outside-wind.mp3', { volume: 0.3 }),
      whispers: mk('/audio/outside-whispers.mp3', { volume: 0.18 }),
      inside: mk('/audio/inside-ambience.mp3', { volume: 0.0 }),
      gate: mk('/audio/gate-creak.mp3', { loop: false, volume: 0.6 }),
      enter: mk('/audio/enter-chime.mp3', { loop: false, volume: 0.55 }),
    }
  }, [])

  useEffect(() => {
    mutedRef.current = !!muted
    const shouldSilence = mutedRef.current || !tabVisibleRef.current || pageHiddenRef.current
    Howler.mute(shouldSilence)
    Object.values(sounds).forEach((s) => s.mute(shouldSilence))
  }, [muted, sounds])

  useEffect(() => {
    const canPlayNow = () =>
      unlockedRef.current &&
      !mutedRef.current &&
      tabVisibleRef.current &&
      !pageHiddenRef.current

    const ensureLoopPlaying = (howl) => {
      if (!canPlayNow()) return
      if (!howl.playing()) {
        try {
          howl.play()
        } catch {
          // Ignore autoplay restriction before user interaction
        }
      }
    }

    const silenceAndSuspend = () => {
      Howler.mute(true)
      Object.values(sounds).forEach((s) => s.mute(true))
      if (sounds.outside.playing()) sounds.outside.pause()
      if (sounds.whispers.playing()) sounds.whispers.pause()
      if (sounds.inside.playing()) sounds.inside.pause()
      if (sounds.gate.playing()) sounds.gate.stop()
      if (sounds.enter.playing()) sounds.enter.stop()
      if (Howler.ctx && Howler.ctx.state === 'running') {
        Howler.ctx.suspend().catch(() => {})
      }
    }

    const resumeIfAllowed = () => {
      if (!tabVisibleRef.current || pageHiddenRef.current) return
      if (mutedRef.current) {
        Howler.mute(true)
        return
      }
      Howler.mute(false)
      Object.values(sounds).forEach((s) => s.mute(false))
      if (!unlockedRef.current) return

      if (Howler.ctx && Howler.ctx.state === 'suspended') {
        Howler.ctx.resume().catch(() => {})
      }

      const mode = desiredModeRef.current
      if (mode === 'inside') {
        ensureLoopPlaying(sounds.inside)
        sounds.inside.volume(0.35)
        if (sounds.outside.playing()) sounds.outside.stop()
        if (sounds.whispers.playing()) sounds.whispers.stop()
      } else if (mode === 'outside') {
        ensureLoopPlaying(sounds.outside)
        ensureLoopPlaying(sounds.whispers)
        if (sounds.inside.playing()) sounds.inside.stop()
      } else if (mode === 'transition') {
        ensureLoopPlaying(sounds.outside)
        ensureLoopPlaying(sounds.whispers)
        ensureLoopPlaying(sounds.inside)
      }
    }

    const handleVisibilityChange = () => {
      tabVisibleRef.current = isTabCurrentlyVisible()
      if (!tabVisibleRef.current) {
        silenceAndSuspend()
      } else {
        pageHiddenRef.current = false
        resumeIfAllowed()
      }
    }

    const handlePageHide = () => {
      pageHiddenRef.current = true
      silenceAndSuspend()
    }

    const handlePageShow = () => {
      pageHiddenRef.current = false
      tabVisibleRef.current = isTabCurrentlyVisible()
      if (tabVisibleRef.current) {
        resumeIfAllowed()
      }
    }

    const unlock = () => {
      if (!isTabCurrentlyVisible() || pageHiddenRef.current) return
      if (unlockedRef.current) return
      unlockedRef.current = true
      if (Howler.ctx && Howler.ctx.state === 'suspended') {
        Howler.ctx.resume().catch(() => {})
      }
      resumeIfAllowed()
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('keydown', unlock)
    }

    // Apply initial tab visibility state immediately
    if (!tabVisibleRef.current) {
      silenceAndSuspend()
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    window.addEventListener('pagehide', handlePageHide)
    window.addEventListener('pageshow', handlePageShow)
    window.addEventListener('pointerdown', unlock)
    window.addEventListener('keydown', unlock)

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.removeEventListener('pagehide', handlePageHide)
      window.removeEventListener('pageshow', handlePageShow)
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('keydown', unlock)
      Object.values(sounds).forEach((s) => s.unload())
    }
  }, [sounds])

  const api = useMemo(() => {
    const canPlay = () =>
      unlockedRef.current &&
      !mutedRef.current &&
      tabVisibleRef.current &&
      !pageHiddenRef.current

    const ensurePlay = (howl) => {
      if (!canPlay()) return
      if (!howl.playing()) {
        try {
          howl.play()
        } catch {
          // Ignore autoplay restriction before user interaction
        }
      }
    }

    return {
      setMuted(next) {
        const isMuted = !!next
        mutedRef.current = isMuted
        const shouldSilence = isMuted || !tabVisibleRef.current || pageHiddenRef.current
        Howler.mute(shouldSilence)
        Object.values(sounds).forEach((s) => s.mute(shouldSilence))
        if (!shouldSilence && unlockedRef.current) {
          if (Howler.ctx && Howler.ctx.state === 'suspended') {
            Howler.ctx.resume().catch(() => {})
          }
          if (desiredModeRef.current === 'inside') {
            ensurePlay(sounds.inside)
            sounds.inside.volume(0.35)
          } else {
            ensurePlay(sounds.outside)
            ensurePlay(sounds.whispers)
          }
        }
      },
      startOutside() {
        desiredModeRef.current = 'outside'
        if (!canPlay()) {
          if (sounds.inside.playing()) sounds.inside.stop()
          return
        }
        ensurePlay(sounds.outside)
        ensurePlay(sounds.whispers)
        if (sounds.inside.playing()) sounds.inside.stop()
      },
      startInside() {
        desiredModeRef.current = 'inside'
        if (!canPlay()) {
          if (sounds.outside.playing()) sounds.outside.stop()
          if (sounds.whispers.playing()) sounds.whispers.stop()
          return
        }
        ensurePlay(sounds.inside)
        sounds.inside.volume(0.35)
        if (sounds.outside.playing()) sounds.outside.stop()
        if (sounds.whispers.playing()) sounds.whispers.stop()
      },
      playGate() {
        if (!tabVisibleRef.current || pageHiddenRef.current) return
        if (!mutedRef.current) {
          unlockedRef.current = true
          if (Howler.ctx && Howler.ctx.state === 'suspended') {
            Howler.ctx.resume().catch(() => {})
          }
          sounds.gate.play()
        }
      },
      playEnter() {
        if (!tabVisibleRef.current || pageHiddenRef.current) return
        if (!mutedRef.current) {
          unlockedRef.current = true
          if (Howler.ctx && Howler.ctx.state === 'suspended') {
            Howler.ctx.resume().catch(() => {})
          }
          sounds.enter.play()
        }
      },
      setGateProximity(t) {
        if (!canPlay()) return
        const k = clamp01(t)
        // Distant stone-muffled pipe organ grows warmer as you approach the oak gates
        sounds.whispers.volume(0.06 + 0.22 * k)
        sounds.outside.volume(0.24 - 0.06 * k)
      },
      crossfadeOutsideToInside(t) {
        desiredModeRef.current = 'transition'
        if (!canPlay()) return
        const k = clamp01(t)
        if (k > 0.01 && k < 0.99) {
          ensurePlay(sounds.outside)
          ensurePlay(sounds.whispers)
          ensurePlay(sounds.inside)
        }
        sounds.outside.volume((1 - k) * 0.22)
        sounds.whispers.volume((1 - k) * 0.26)
        sounds.inside.volume(k * 0.36)
      },
    }
  }, [sounds])

  return api
}
