import { useEffect, useRef } from 'react'

function random(min, max) { return min + Math.random() * (max - min) }

export default function FireworksCanvas({ burst, reducedMotion }) {
  const canvasRef = useRef(null)
  const burstRef = useRef(burst)

  useEffect(() => { burstRef.current = burst }, [burst])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    let width = 0
    let height = 0
    let animationId = 0
    let particles = []
    let rockets = []
    let stars = []
    let running = true
    let lastBurst = burstRef.current
    let ambientTimer = 0
    let lastTime = 0

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      stars = Array.from({ length: reducedMotion ? 40 : Math.min(130, Math.floor(width / 8)) }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: random(0.35, 1.25),
        a: random(0.2, 0.8),
        p: random(0.5, 2),
      }))
    }

    const explode = (x, y, force = 1) => {
      if (particles.length > 900) particles.splice(0, 300)
      const palette = ['#FFD700', '#F5D98B', '#38BDF8', '#E8A87C', '#F8FAFC', '#8B1E3F', '#C4465B']
      const pattern = Math.floor(Math.random() * 4)
      const count = reducedMotion ? 18 : Math.floor(random(34, 58) * force)
      for (let i = 0; i < count; i++) {
        let angle
        let speed
        if (pattern === 1) {
          angle = (i / count) * Math.PI * 2
          speed = random(1.5, 4.2)
        } else if (pattern === 2) {
          const t = (i / count) * Math.PI * 2
          angle = t
          speed = 2.5 + (1 + Math.sin(5 * t)) * 1.2
        } else if (pattern === 3) {
          angle = random(0, Math.PI * 2)
          speed = i % 2 === 0 ? random(2.5, 5) : random(0.8, 2)
        } else {
          angle = (i / count) * Math.PI * 2
          speed = random(1.8, 4.8)
        }
        particles.push({
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          decay: random(0.008, 0.018),
          color: palette[Math.floor(Math.random() * palette.length)],
          size: random(0.8, 2.2),
        })
      }
    }

    const launch = (targetX = random(width * 0.15, width * 0.85), targetY = random(height * 0.12, height * 0.48)) => {
      rockets.push({
        x: targetX + random(-80, 80),
        y: height + 10,
        tx: targetX,
        ty: targetY,
        vx: random(-0.35, 0.35),
        vy: random(-8.5, -6.5),
        life: 1,
      })
    }

    const draw = (time) => {
      if (!running) return
      const delta = Math.min(2, (time - lastTime) / 16.67 || 1)
      lastTime = time
      ctx.clearRect(0, 0, width, height)

      stars.forEach((star) => {
        star.a += Math.sin(time * 0.001 * star.p) * 0.003
        ctx.globalAlpha = Math.max(0.12, Math.min(0.85, star.a))
        ctx.fillStyle = '#F8FAFC'
        ctx.beginPath()
        ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2)
        ctx.fill()
      })
      ctx.globalAlpha = 1

      if (burstRef.current !== lastBurst) {
        const amount = burstRef.current - lastBurst
        for (let i = 0; i < Math.min(amount, 12); i++) {
          explode(random(width * 0.12, width * 0.88), random(height * 0.12, height * 0.58), amount > 20 ? 1.6 : 0.7)
        }
        lastBurst = burstRef.current
      }

      ambientTimer += delta
      if (!reducedMotion && ambientTimer > 180 && Math.random() < 0.018) {
        launch()
        ambientTimer = 0
      }

      rockets = rockets.filter((rocket) => {
        rocket.x += rocket.vx * delta
        rocket.y += rocket.vy * delta
        rocket.vy += 0.05 * delta
        ctx.globalAlpha = 0.75
        ctx.strokeStyle = '#F5D98B'
        ctx.lineWidth = 1.2
        ctx.beginPath()
        ctx.moveTo(rocket.x, rocket.y + 8)
        ctx.lineTo(rocket.x - rocket.vx * 5, rocket.y + 20)
        ctx.stroke()
        if (rocket.y <= rocket.ty || rocket.vy >= -1) {
          explode(rocket.tx, rocket.ty)
          return false
        }
        return true
      })

      particles = particles.filter((particle) => {
        particle.vx *= 0.985
        particle.vy *= 0.985
        particle.vy += 0.025 * delta
        particle.x += particle.vx * delta
        particle.y += particle.vy * delta
        particle.life -= particle.decay * delta
        if (particle.life <= 0) return false
        ctx.globalAlpha = particle.life
        ctx.fillStyle = particle.color
        ctx.beginPath()
        ctx.arc(particle.x, particle.y, particle.size * particle.life, 0, Math.PI * 2)
        ctx.fill()
        return true
      })
      ctx.globalAlpha = 1
      animationId = requestAnimationFrame(draw)
    }

    const visibility = () => {
      if (document.hidden) {
        running = false
        cancelAnimationFrame(animationId)
      } else if (!running) {
        running = true
        lastTime = performance.now()
        animationId = requestAnimationFrame(draw)
      }
    }

    resize()
    window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', visibility)
    animationId = requestAnimationFrame(draw)
    return () => {
      running = false
      cancelAnimationFrame(animationId)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', visibility)
    }
  }, [reducedMotion])

  return <canvas ref={canvasRef} className="fireworks-canvas" aria-hidden="true" />
}
