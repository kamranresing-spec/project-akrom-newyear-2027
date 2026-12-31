import { useEffect, useRef, useState } from 'react'
import { loveConfig } from '../loveConfig.js'
import './CinematicBackground.css'

function createParticles(width, height, reducedMotion, lowPower) {
  const count = reducedMotion ? 0 : lowPower ? 18 : Math.min(60, Math.floor(width / 20))
  return Array.from({ length: count }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    radius: Math.random() < 0.08 ? 3 + Math.random() * 4 : 0.6 + Math.random() * 2,
    speed: 0.08 + Math.random() * 0.28,
    drift: (Math.random() - 0.5) * 0.22,
    alpha: Math.random() < 0.08 ? 0.06 + Math.random() * 0.1 : 0.15 + Math.random() * 0.45,
    twinkle: Math.random() * Math.PI * 2,
    heart: Math.random() < 0.08,
    bokeh: Math.random() < 0.08,
    color: Math.random() < 0.15 ? '255,255,255' : '245,217,139',
  }))
}

function drawHeart(context, x, y, size) {
  context.beginPath()
  context.moveTo(x, y + size * 0.35)
  context.bezierCurveTo(x - size, y - size * 0.25, x - size * 0.45, y - size, x, y - size * 0.42)
  context.bezierCurveTo(x + size * 0.45, y - size, x + size, y - size * 0.25, x, y + size * 0.35)
  context.fill()
}

export default function CinematicBackground({ openingReady, onEnding, scene }) {
  const canvasRef = useRef(null)
  const parallaxRef = useRef(null)
  const touchParticles = useRef([])
  const lastMoodRef = useRef('opening')
  const [mood, setMood] = useState('opening')
  const [photoLoaded, setPhotoLoaded] = useState(false)
  const [videoLoaded, setVideoLoaded] = useState(false)
  const [videoFailed, setVideoFailed] = useState(false)
  const [lowPower] = useState(() => (
    window.matchMedia('(max-width: 600px)').matches
    || (navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4)
    || navigator.connection?.saveData === true
  ))

  const useVideo = loveConfig.backgroundMode === 'video' && !videoFailed
  const moodName = scene || mood
  const photoStyles = {
    '--photo-desktop-position': loveConfig.photoPositionDesktop,
    '--photo-mobile-position': loveConfig.photoPositionMobile,
    '--photo-scale': loveConfig.photoScale,
    '--photo-duration': `${loveConfig.animationDuration}s`,
    '--photo-overlay-opacity': loveConfig.overlayOpacity,
    '--light-level': moodName === 'apology' ? 0.045 : moodName === 'gratitude' || moodName === 'hope' || moodName === 'ending' ? 0.13 : 0.075,
  }

  useEffect(() => {
    if (scene) return undefined
    const targets = [...document.querySelectorAll('[data-mood]')]
    if (!targets.length) return undefined
    const observer = new IntersectionObserver((entries) => {
      const active = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
      if (active) {
        const nextMood = active.target.dataset.mood || 'opening'
        if (nextMood === 'ending' && lastMoodRef.current !== 'ending') onEnding()
        lastMoodRef.current = nextMood
        setMood(nextMood)
      }
    }, { rootMargin: '-20% 0px -30% 0px', threshold: [0, 0.15, 0.35, 0.6] })
    targets.forEach((target) => observer.observe(target))
    return () => observer.disconnect()
  }, [onEnding, scene])

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const canvas = canvasRef.current
    const context = canvas.getContext('2d', { alpha: true })
    let width = 0
    let height = 0
    let dpr = 1
    let particles = []
    let frameId = 0
    let running = true
    let previousFrame = 0
    let pointerX = 0
    let pointerY = 0
    let targetX = 0
    let targetY = 0

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      context.setTransform(dpr, 0, 0, dpr, 0, 0)
      particles = createParticles(width, height, media.matches, lowPower || width <= 600)
      draw(performance.now(), true)
    }

    const handlePointerMove = (event) => {
      if (event.pointerType === 'touch' || media.matches) return
      targetX = (event.clientX / width - 0.5) * 12
      targetY = (event.clientY / height - 0.5) * 10
    }

    const handlePointerDown = (event) => {
      if (media.matches) return
      touchParticles.current.push({
        x: event.clientX,
        y: event.clientY,
        life: 1,
        size: 7 + Math.random() * 5,
      })
      if (touchParticles.current.length > 8) touchParticles.current.shift()
    }

    const draw = (time, staticFrame = false) => {
      if (!running) return
      const delta = Math.min((time - previousFrame) / 16.67 || 1, 2)
      previousFrame = time
      context.clearRect(0, 0, width, height)
      pointerX += (targetX - pointerX) * 0.018
      pointerY += (targetY - pointerY) * 0.018
      parallaxRef.current?.style.setProperty('--parallax-x', `${pointerX.toFixed(2)}px`)
      parallaxRef.current?.style.setProperty('--parallax-y', `${pointerY.toFixed(2)}px`)

      particles.forEach((particle) => {
        if (!staticFrame && !media.matches) {
          particle.y -= particle.speed * delta
          particle.x += particle.drift * delta
          if (particle.y < -8) {
            particle.y = height + 8
            particle.x = Math.random() * width
          }
          if (particle.x < -8) particle.x = width + 8
          if (particle.x > width + 8) particle.x = -8
        }
        const shimmer = media.matches ? 1 : 0.78 + Math.sin(time * 0.001 + particle.twinkle) * 0.22
        context.globalAlpha = particle.alpha * shimmer
        context.fillStyle = `rgba(${particle.color},1)`
        if (particle.heart) {
          drawHeart(context, particle.x, particle.y, particle.radius * 2.5)
        } else if (particle.bokeh) {
          context.beginPath()
          context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2)
          context.fill()
        } else {
          context.beginPath()
          context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2)
          context.fill()
        }
      })

      touchParticles.current = touchParticles.current.filter((particle) => {
        if (!staticFrame) {
          particle.life -= 0.018 * delta
          particle.y -= 0.25 * delta
        }
        if (particle.life <= 0) return false
        context.globalAlpha = particle.life * 0.5
        context.fillStyle = '#f5d98b'
        drawHeart(context, particle.x, particle.y, particle.size)
        return true
      })
      context.globalAlpha = 1
      if (!media.matches) frameId = requestAnimationFrame(draw)
    }

    const handleVisibility = () => {
      if (document.hidden) {
        running = false
        cancelAnimationFrame(frameId)
      } else if (!running) {
        running = true
        previousFrame = performance.now()
        frameId = requestAnimationFrame(draw)
      }
    }

    const handleMotionPreference = () => {
      resize()
      if (media.matches) {
        cancelAnimationFrame(frameId)
      } else if (running) {
        frameId = requestAnimationFrame(draw)
      }
    }

    resize()
    if (!media.matches) frameId = requestAnimationFrame(draw)
    window.addEventListener('resize', resize, { passive: true })
    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    window.addEventListener('pointerdown', handlePointerDown, { passive: true })
    document.addEventListener('visibilitychange', handleVisibility)
    media.addEventListener('change', handleMotionPreference)

    return () => {
      running = false
      cancelAnimationFrame(frameId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('visibilitychange', handleVisibility)
      media.removeEventListener('change', handleMotionPreference)
    }
  }, [lowPower])

  const handleVideoError = () => {
    setVideoFailed(true)
    setVideoLoaded(false)
    setPhotoLoaded(false)
  }

  return (
    <div
      className={`cinematic-background mood-${moodName} ${openingReady ? 'is-revealed' : ''} ${useVideo ? 'has-video' : ''}`}
      style={photoStyles}
      aria-hidden="true"
    >
      <div className="cinematic-photo-parallax" ref={parallaxRef}>
        {useVideo ? (
          <video
            className="cinematic-media cinematic-video"
            src={loveConfig.videoUrl}
            autoPlay
            muted
            loop
            playsInline
            onLoadedData={() => setVideoLoaded(true)}
            onError={handleVideoError}
          />
        ) : (
          <img
            className={`cinematic-media cinematic-photo ${photoLoaded ? 'photo-is-loaded' : ''}`}
            src={loveConfig.photoUrl}
            alt=""
            fetchPriority="high"
            onLoad={() => setPhotoLoaded(true)}
            onError={() => setPhotoLoaded(false)}
          />
        )}
      </div>
      <div className={`cinematic-placeholder ${photoLoaded || videoLoaded ? 'placeholder-hidden' : ''}`} />
      <div className="cinematic-overlay" />
      <div className="cinematic-light-leak" />
      <div className="cinematic-flare" />
      <canvas ref={canvasRef} className="cinematic-particles" aria-hidden="true" />
      <div className="opening-blackout" />
      <div className="opening-glint" />
      <div className="transition-light" />
    </div>
  )
}
