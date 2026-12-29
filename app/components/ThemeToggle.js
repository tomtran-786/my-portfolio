'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { COLOR_MODE_STORAGE_KEY } from '@/app/theme'
import { EclipseVortexSystem, drawEclipseToggle } from '@/app/components/eclipseRenderer'

// Matches the 2.1313:1 stadium aspect ratio of togglesergi.framer.website
const TOGGLE_WIDTH = 81
const TOGGLE_HEIGHT = 38
const OVERLAY_SIZE = 232
const DRAG_THRESHOLD_PX = 4
const TRANSITION_DURATION_MS = 580

function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

function currentMode() {
  return document.documentElement.dataset.colorMode === 'dark' ? 'dark' : 'light'
}

function savedMode() {
  try {
    return localStorage.getItem(COLOR_MODE_STORAGE_KEY)
  } catch {
    return null
  }
}

export default function ThemeToggle({ locale = 'en' }) {
  const [mode, setMode] = useState(null)
  const [vortexRect, setVortexRect] = useState(null)

  const buttonRef = useRef(null)
  const canvasRef = useRef(null)
  const overlayCanvasRef = useRef(null)

  const progressRef = useRef(0)
  const animRef = useRef(null) // { from, to, startTime, duration, burstFired }
  const vortexRef = useRef(null)
  const rafRef = useRef(0)
  const lastFrameTimeRef = useRef(0)
  const reducedMotionRef = useRef(false)
  const vortexVisibleRef = useRef(false)

  const dragRef = useRef({
    active: false,
    pointerId: null,
    startX: 0,
    startProgress: 0,
    moved: false,
    lastSparkTime: 0,
  })
  const skipNextClickRef = useRef(false)

  const syncOverlayPosition = useCallback(() => {
    const btn = buttonRef.current
    if (!btn) return null
    const rect = btn.getBoundingClientRect()
    const pos = {
      x: rect.right - rect.height * 0.5,
      y: rect.top + rect.height * 0.5,
    }
    return pos
  }, [])

  const showVortexOverlay = useCallback(() => {
    if (reducedMotionRef.current) return
    const pos = syncOverlayPosition()
    if (!pos) return
    vortexVisibleRef.current = true
    setVortexRect(pos)
  }, [syncOverlayPosition])

  const paintToggle = useCallback((progress, timeSec) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5)
    const targetW = Math.round(TOGGLE_WIDTH * dpr)
    const targetH = Math.round(TOGGLE_HEIGHT * dpr)
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW
      canvas.height = targetH
    }
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    drawEclipseToggle(ctx, TOGGLE_WIDTH, TOGGLE_HEIGHT, progress, timeSec, reducedMotionRef.current)
  }, [])

  const ensureLoop = useCallback(() => {
    if (rafRef.current) return

    const tick = (now) => {
      const dt = lastFrameTimeRef.current ? (now - lastFrameTimeRef.current) / 1000 : 1 / 60
      lastFrameTimeRef.current = now

      const anim = animRef.current
      if (anim) {
        const elapsed = now - anim.startTime
        const t = anim.duration > 0 ? clamp(elapsed / anim.duration, 0, 1) : 1
        const nextProgress = anim.from + (anim.to - anim.from) * easeInOutCubic(t)
        progressRef.current = nextProgress

        // Fire the swirling eclipse particle burst right as the moon engages/leaves the sun
        if (!anim.burstFired && !reducedMotionRef.current) {
          const goingDark = anim.to > anim.from
          const crossed = goingDark ? nextProgress >= 0.78 : nextProgress <= 0.86
          if (crossed) {
            anim.burstFired = true
            if (!vortexRef.current) vortexRef.current = new EclipseVortexSystem()
            const moonR = (TOGGLE_HEIGHT - 4) * 0.392
            vortexRef.current.triggerBurst(goingDark ? 'toDark' : 'toLight', moonR)
            showVortexOverlay()
          }
        }

        if (t >= 1) {
          progressRef.current = anim.to
          animRef.current = null
        }
      }

      paintToggle(progressRef.current, now / 1000)

      const vortex = vortexRef.current
      const overlay = overlayCanvasRef.current
      if (vortex && vortex.active && overlay) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2.5)
        const targetSize = Math.round(OVERLAY_SIZE * dpr)
        if (overlay.width !== targetSize || overlay.height !== targetSize) {
          overlay.width = targetSize
          overlay.height = targetSize
        }
        const octx = overlay.getContext('2d')
        if (octx) {
          octx.setTransform(dpr, 0, 0, dpr, 0, 0)
          octx.clearRect(0, 0, OVERLAY_SIZE, OVERLAY_SIZE)
          const moonR = (TOGGLE_HEIGHT - 4) * 0.392
          vortex.stepAndDraw(octx, OVERLAY_SIZE * 0.5, OVERLAY_SIZE * 0.5, moonR, dt)
        }
      } else if (vortexVisibleRef.current && (!vortex || !vortex.active) && !dragRef.current.active) {
        vortexVisibleRef.current = false
        setVortexRect(null)
      }

      const keepRunning =
        Boolean(animRef.current) ||
        Boolean(vortex && vortex.active) ||
        dragRef.current.active

      if (keepRunning) {
        rafRef.current = window.requestAnimationFrame(tick)
      } else {
        rafRef.current = 0
        lastFrameTimeRef.current = 0
      }
    }

    rafRef.current = window.requestAnimationFrame(tick)
  }, [paintToggle, showVortexOverlay])

  const animateToMode = useCallback(
    (nextMode, { withBurst = true, instant = false } = {}) => {
      const target = nextMode === 'dark' ? 1 : 0
      if (instant || reducedMotionRef.current) {
        animRef.current = null
        progressRef.current = target
        paintToggle(target, performance.now() / 1000)
        return
      }

      const from = progressRef.current
      const distance = Math.abs(target - from)
      if (distance < 0.005) {
        progressRef.current = target
        paintToggle(target, performance.now() / 1000)
        return
      }

      // If snapping from a drag that already crossed into totality, fire burst immediately
      let burstFired = !withBurst
      if (withBurst && ((target === 1 && from >= 0.78) || (target === 0 && from <= 0.86))) {
        burstFired = true
        if (!vortexRef.current) vortexRef.current = new EclipseVortexSystem()
        const moonR = (TOGGLE_HEIGHT - 4) * 0.392
        vortexRef.current.triggerBurst(target === 1 ? 'toDark' : 'toLight', moonR)
        showVortexOverlay()
      }

      animRef.current = {
        from,
        to: target,
        startTime: performance.now(),
        duration: Math.max(220, Math.round(TRANSITION_DURATION_MS * Math.pow(distance, 0.65))),
        burstFired,
      }
      ensureLoop()
    },
    [ensureLoop, paintToggle, showVortexOverlay]
  )

  const commitMode = useCallback(
    (nextMode, { withBurst = true } = {}) => {
      document.documentElement.dataset.colorMode = nextMode
      try {
        localStorage.setItem(COLOR_MODE_STORAGE_KEY, nextMode)
      } catch {
        // The visual toggle still works for this document when storage is blocked.
      }
      setMode(nextMode)
      animateToMode(nextMode, { withBurst })
    },
    [animateToMode]
  )

  useEffect(() => {
    const root = document.documentElement
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const reduceMq = window.matchMedia('(prefers-reduced-motion: reduce)')
    reducedMotionRef.current = reduceMq.matches

    const applyExternal = (nextMode, instant = false) => {
      root.dataset.colorMode = nextMode
      setMode(nextMode)
      animateToMode(nextMode, { withBurst: false, instant })
    }

    applyExternal(currentMode(), true)

    const handleStorage = (event) => {
      if (event.key !== COLOR_MODE_STORAGE_KEY) return
      if (event.newValue === 'dark' || event.newValue === 'light') {
        applyExternal(event.newValue, false)
      }
    }

    const handleSystemChange = (event) => {
      if (savedMode()) return
      applyExternal(event.matches ? 'dark' : 'light', false)
    }

    const handleReduceChange = (event) => {
      reducedMotionRef.current = event.matches
      paintToggle(progressRef.current, performance.now() / 1000)
    }

    const handleViewportChange = () => {
      if (vortexVisibleRef.current) {
        const pos = syncOverlayPosition()
        if (pos) setVortexRect(pos)
      }
    }

    window.addEventListener('storage', handleStorage)
    media.addEventListener('change', handleSystemChange)
    reduceMq.addEventListener('change', handleReduceChange)
    window.addEventListener('scroll', handleViewportChange, { passive: true })
    window.addEventListener('resize', handleViewportChange)

    return () => {
      window.removeEventListener('storage', handleStorage)
      media.removeEventListener('change', handleSystemChange)
      reduceMq.removeEventListener('change', handleReduceChange)
      window.removeEventListener('scroll', handleViewportChange)
      window.removeEventListener('resize', handleViewportChange)
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current)
        rafRef.current = 0
      }
    }
  }, [animateToMode, paintToggle, syncOverlayPosition])

  const handlePointerDown = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    e.currentTarget.setPointerCapture?.(e.pointerId)
    animRef.current = null
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startProgress: progressRef.current,
      moved: false,
      lastSparkTime: 0,
    }
  }

  const handlePointerMove = (e) => {
    const drag = dragRef.current
    if (!drag.active || drag.pointerId !== e.pointerId) return
    const dx = e.clientX - drag.startX
    if (!drag.moved && Math.abs(dx) >= DRAG_THRESHOLD_PX) {
      drag.moved = true
    }
    if (!drag.moved) return

    const travel = TOGGLE_WIDTH - TOGGLE_HEIGHT
    const nextP = clamp(drag.startProgress + dx / travel, 0, 1)
    progressRef.current = nextP

    // Emit shimmering sparks off the diamond ring while scrubbing near totality
    const now = performance.now()
    if (!reducedMotionRef.current && nextP > 0.72 && now - drag.lastSparkTime > 38) {
      drag.lastSparkTime = now
      if (!vortexRef.current) vortexRef.current = new EclipseVortexSystem()
      const moonR = (TOGGLE_HEIGHT - 4) * 0.392
      vortexRef.current.emitDragSpark(moonR, (nextP - 0.72) / 0.28)
      showVortexOverlay()
    }

    ensureLoop()
  }

  const finishPointer = (e, cancelled = false) => {
    const drag = dragRef.current
    if (!drag.active || drag.pointerId !== e.pointerId) return
    drag.active = false
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }

    skipNextClickRef.current = true
    window.setTimeout(() => {
      skipNextClickRef.current = false
    }, 0)

    if (cancelled) {
      animateToMode(currentMode(), { withBurst: false })
      return
    }

    const prevMode = currentMode()
    if (!drag.moved) {
      commitMode(prevMode === 'dark' ? 'light' : 'dark', { withBurst: true })
    } else {
      const nextMode = progressRef.current >= 0.5 ? 'dark' : 'light'
      commitMode(nextMode, { withBurst: nextMode !== prevMode })
    }
  }

  const handleClick = () => {
    // Pointer interactions commit on pointerup; this handles keyboard (Space/Enter) & AT activation.
    if (skipNextClickRef.current) {
      skipNextClickRef.current = false
      return
    }
    const nextMode = currentMode() === 'dark' ? 'light' : 'dark'
    commitMode(nextMode, { withBurst: true })
  }

  const isDark = mode === 'dark'
  const label =
    locale === 'vi'
      ? isDark
        ? 'Chuyển sang giao diện sáng'
        : 'Chuyển sang giao diện tối'
      : isDark
        ? 'Switch to light mode'
        : 'Switch to dark mode'

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        role="switch"
        className="theme-toggle"
        aria-label={label}
        aria-checked={isDark}
        title={label}
        data-impeccable-ignore="radial-gradient-halo radial-spotlight-glow"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={(e) => finishPointer(e, false)}
        onPointerCancel={(e) => finishPointer(e, true)}
        onClick={handleClick}
      >
        <canvas
          ref={canvasRef}
          className="theme-toggle-canvas"
          width={TOGGLE_WIDTH}
          height={TOGGLE_HEIGHT}
          aria-hidden="true"
        />
      </button>

      {vortexRect &&
        typeof document !== 'undefined' &&
        createPortal(
          <canvas
            ref={overlayCanvasRef}
            className="theme-toggle-vortex"
            aria-hidden="true"
            data-impeccable-ignore="radial-gradient-halo radial-spotlight-glow"
            style={{
              left: `${Math.round(vortexRect.x - OVERLAY_SIZE * 0.5)}px`,
              top: `${Math.round(vortexRect.y - OVERLAY_SIZE * 0.5)}px`,
              width: `${OVERLAY_SIZE}px`,
              height: `${OVERLAY_SIZE}px`,
            }}
          />,
          document.body
        )}
    </>
  )
}
