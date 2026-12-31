import { useEffect, useRef } from 'react'

const random = (min, max) => min + Math.random() * (max - min)

export default function FireworksCanvas({ active, burst, reducedMotion }) {
  const canvasRef = useRef(null)
  const burstRef = useRef(burst)

  useEffect(() => {
    burstRef.current = burst
  }, [burst])

  useEffect(() => {
    if (!active) return undefined
    const canvas = canvasRef.current
    const context = canvas.getContext('2d')
    if (!context) return undefined

    let width = 0
    let height = 0
    let animationFrame = 0
    let lastBurst = 0
    let lastTime = 0
    let lastLaunch = 0
    let visible = !document.hidden
    let particles = []
    let rockets = []

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.floor(width * ratio)
      canvas.height = Math.floor(height * ratio)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
    }

    const explode = (x, y) => {
      const count = reducedMotion ? 12 : width < 600 ? 22 : 34
      const colors = ['#f8dc99', '#fff4d1', '#c88a61', '#a93e52']
      for (let index = 0; index < count; index += 1) {
        const angle = (index / count) * Math.PI * 2
        const speed = random(1, reducedMotion ? 2 : 3.2)
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          decay: random(0.012, 0.022),
          color: colors[index % colors.length],
          size: random(0.8, 1.8),
        })
      }
      if (particles.length > 260) particles.splice(0, particles.length - 260)
    }

    const launch = () => {
      const targetX = random(width * 0.2, width * 0.8)
      const targetY = random(height * 0.15, height * 0.47)
      rockets.push({ x: targetX, y: height + 4, targetX, targetY, speed: random(5, 7) })
    }

    const draw = (time) => {
      if (!visible) return
      const delta = Math.min(2, (time - lastTime) / 16.67 || 1)
      lastTime = time
      context.clearRect(0, 0, width, height)

      if (burstRef.current !== lastBurst) {
        explode(random(width * 0.25, width * 0.75), random(height * 0.2, height * 0.46))
        lastBurst = burstRef.current
      }

      if (!reducedMotion && time - lastLaunch > 2200) {
        launch()
        lastLaunch = time
      }

      rockets = rockets.filter((rocket) => {
        rocket.y -= rocket.speed * delta
        rocket.x += (rocket.targetX - rocket.x) * 0.025 * delta
        context.globalAlpha = 0.55
        context.strokeStyle = '#eacb83'
        context.lineWidth = 1
        context.beginPath()
        context.moveTo(rocket.x, rocket.y + 6)
        context.lineTo(rocket.x, rocket.y + 17)
        context.stroke()
        if (rocket.y <= rocket.targetY) {
          explode(rocket.targetX, rocket.targetY)
          return false
        }
        return true
      })

      particles = particles.filter((particle) => {
        particle.x += particle.vx * delta
        particle.y += particle.vy * delta
        particle.vx *= 0.985
        particle.vy *= 0.985
        particle.life -= particle.decay * delta
        if (particle.life <= 0) return false
        context.globalAlpha = particle.life * 0.8
        context.fillStyle = particle.color
        context.beginPath()
        context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2)
        context.fill()
        return true
      })
      context.globalAlpha = 1
      if (reducedMotion && particles.length === 0 && rockets.length === 0) return
      animationFrame = requestAnimationFrame(draw)
    }

    const handleVisibility = () => {
      visible = !document.hidden
      if (!visible) {
        cancelAnimationFrame(animationFrame)
      } else {
        lastTime = performance.now()
        animationFrame = requestAnimationFrame(draw)
      }
    }

    resize()
    window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', handleVisibility)
    if (visible) animationFrame = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(animationFrame)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', handleVisibility)
      context.clearRect(0, 0, width, height)
    }
  }, [active, burst, reducedMotion])

  return <canvas ref={canvasRef} className="fireworks-canvas" aria-hidden="true" />
}
