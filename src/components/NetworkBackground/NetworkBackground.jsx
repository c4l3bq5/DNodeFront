import { useEffect, useRef } from 'react'

// Red interactiva de nodos en Canvas: reacciona al puntero y transmite pulsos de información
export default function NetworkBackground({ color = '83,150,134', linkDist = 155, ambientInterval = 520, ambientBurst = 1, }) {
  const ref = useRef(null)

  useEffect(() => {
    const cv = ref.current
    if (!cv) return
    const ctx = cv.getContext('2d')
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches

    let W = 0
    let H = 0
    let dpr = 1
    let nodes = []
    let packets = []
    let raf = 0
    let lastAmbient = 0
    let lastHoverEmit = 0
    let lastNearest = -1

    const mouse = { x: -9999, y: -9999, active: false, vx: 0, vy: 0 }
    const MOUSE_RADIUS = 175
    const MAX_PACKETS = 28

    const init = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      W = cv.offsetWidth
      H = cv.offsetHeight
      cv.width = Math.round(W * dpr)
      cv.height = Math.round(H * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const count = Math.max(24, Math.round((W * H) / 18500))
      nodes = Array.from({ length: count }, () => {
        const bvx = (Math.random() - 0.5) * 0.34
        const bvy = (Math.random() - 0.5) * 0.34
        return {
          x: Math.random() * W,
          y: Math.random() * H,
          vx: bvx,
          vy: bvy,
          bvx,
          bvy,
          glow: 0,
          ripple: 0,
          r: 1.7,
        }
      })
      packets = []
    }

    const emitFrom = (fromIdx, limit = 2) => {
      if (fromIdx < 0 || fromIdx >= nodes.length || packets.length >= MAX_PACKETS) return
      const origin = nodes[fromIdx]
      origin.glow = Math.max(origin.glow, 0.9)
      origin.ripple = 1

      const neighbors = []
      for (let j = 0; j < nodes.length; j++) {
        if (j === fromIdx) continue
        const d = Math.hypot(origin.x - nodes[j].x, origin.y - nodes[j].y)
        if (d < linkDist) neighbors.push({ j, d })
      }
      neighbors.sort((a, b) => a.d - b.d)

      let added = 0
      for (const { j } of neighbors) {
        if (added >= limit || packets.length >= MAX_PACKETS) break
        packets.push({
          from: fromIdx,
          to: j,
          t: 0,
          speed: 0.022 + Math.random() * 0.016,
        })
        added++
      }
    }

    const findNearest = (mx, my, maxDist = MOUSE_RADIUS) => {
      let best = -1
      let bestD = maxDist
      for (let i = 0; i < nodes.length; i++) {
        const d = Math.hypot(nodes[i].x - mx, nodes[i].y - my)
        if (d < bestD) {
          bestD = d
          best = i
        }
      }
      return best
    }

    const onPointerMove = (e) => {
      if (still) return
      const rect = cv.getBoundingClientRect()
      const inside =
        e.clientX >= rect.left - 24 &&
        e.clientX <= rect.right + 24 &&
        e.clientY >= rect.top - 24 &&
        e.clientY <= rect.bottom + 24

      if (!inside) {
        mouse.active = false
        lastNearest = -1
        return
      }

      const nx = e.clientX - rect.left
      const ny = e.clientY - rect.top
      if (mouse.active) {
        mouse.vx = Math.max(-12, Math.min(12, nx - mouse.x))
        mouse.vy = Math.max(-12, Math.min(12, ny - mouse.y))
      }
      mouse.x = nx
      mouse.y = ny
      mouse.active = true

      const now = performance.now()
      const nearest = findNearest(nx, ny, 120)
      if (nearest !== -1 && (nearest !== lastNearest || now - lastHoverEmit > 160)) {
        lastNearest = nearest
        lastHoverEmit = now
        emitFrom(nearest, 2)
      }
    }

    const onPointerDown = (e) => {
      if (still) return
      const rect = cv.getBoundingClientRect()
      if (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      ) {
        return
      }
      const nearest = findNearest(e.clientX - rect.left, e.clientY - rect.top, 180)
      if (nearest !== -1) emitFrom(nearest, 4)
    }

    const onPointerLeave = () => {
      mouse.active = false
      lastNearest = -1
    }

    const draw = (now = performance.now()) => {
      ctx.clearRect(0, 0, W, H)

      if (!still) {
        // Pulso ambiental periódico entre nodos conectados
        if (now - lastAmbient > ambientInterval && nodes.length > 1) {
          lastAmbient = now
          emitFrom(Math.floor(Math.random() * nodes.length), ambientBurst)
        }

        // Física suave de nodos + reacción al puntero
        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i]

          if (mouse.active) {
            const dx = n.x - mouse.x
            const dy = n.y - mouse.y
            const d = Math.hypot(dx, dy)
            if (d < MOUSE_RADIUS && d > 0.001) {
              const factor = 1 - d / MOUSE_RADIUS
              // Empuje elástico suave + leve arrastre del movimiento del mouse
              const push = d < 95 ? ((95 - d) / 95) * 0.55 : -factor * 0.08
              n.vx += (dx / d) * push + mouse.vx * factor * 0.015
              n.vy += (dy / d) * push + mouse.vy * factor * 0.015
              n.glow = Math.max(n.glow, factor * 0.65)
            }
          }

          // Amortigua hacia la velocidad base orgánica
          n.vx = n.vx * 0.94 + n.bvx * 0.06
          n.vy = n.vy * 0.94 + n.bvy * 0.06

          n.x = (n.x + n.vx + W) % W
          n.y = (n.y + n.vy + H) % H
          n.glow = Math.max(0, n.glow - 0.025)
          n.ripple = Math.max(0, n.ripple - 0.03)
        }

        mouse.vx *= 0.85
        mouse.vy *= 0.85
      }

      // Conexiones entre nodos
      ctx.lineWidth = 1
      for (let i = 0; i < nodes.length; i++) {
        const ni = nodes[i]
        for (let j = i + 1; j < nodes.length; j++) {
          const nj = nodes[j]
          const d = Math.hypot(ni.x - nj.x, ni.y - nj.y)
          if (d < linkDist) {
            const boost = Math.max(ni.glow, nj.glow) * 0.25
            const alpha = (0.36 + boost) * (1 - d / linkDist)
            ctx.strokeStyle = `rgba(${color},${alpha.toFixed(3)})`
            ctx.beginPath()
            ctx.moveTo(ni.x, ni.y)
            ctx.lineTo(nj.x, nj.y)
            ctx.stroke()
          }
        }
      }

      // Conexiones interactivas desde el cursor hacia nodos cercanos
      if (mouse.active && !still) {
        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i]
          const d = Math.hypot(n.x - mouse.x, n.y - mouse.y)
          if (d < linkDist) {
            const alpha = 0.48 * (1 - d / linkDist)
            ctx.strokeStyle = `rgba(${color},${alpha.toFixed(3)})`
            ctx.beginPath()
            ctx.moveTo(mouse.x, mouse.y)
            ctx.lineTo(n.x, n.y)
            ctx.stroke()
          }
        }
      }

      // Paquetes de información viajando entre nodos
      if (!still) {
        const nextPackets = []
        for (let p = 0; p < packets.length; p++) {
          const pk = packets[p]
          pk.t += pk.speed
          const a = nodes[pk.from]
          const b = nodes[pk.to]
          if (!a || !b) continue
          const d = Math.hypot(a.x - b.x, a.y - b.y)
          // Evita dibujar líneas largas si un nodo cruzó el borde del canvas
          if (d > linkDist * 1.4) continue

          if (pk.t >= 1) {
            b.glow = 1
            b.ripple = 1
            continue
          }

          const px = a.x + (b.x - a.x) * pk.t
          const py = a.y + (b.y - a.y) * pk.t
          const tailT = Math.max(0, pk.t - 0.16)
          const tx = a.x + (b.x - a.x) * tailT
          const ty = a.y + (b.y - a.y) * tailT

          ctx.strokeStyle = `rgba(${color},0.75)`
          ctx.lineWidth = 1.25
          ctx.beginPath()
          ctx.moveTo(tx, ty)
          ctx.lineTo(px, py)
          ctx.stroke()

          ctx.fillStyle = `rgba(${color},0.95)`
          ctx.beginPath()
          ctx.arc(px, py, 1.65, 0, Math.PI * 2)
          ctx.fill()

          nextPackets.push(pk)
        }
        packets = nextPackets
        ctx.lineWidth = 1
      }

      // Nodos y halos al recibir información o interacción
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i]
        const targetR = 1.7 + n.glow * 1.1
        n.r += (targetR - n.r) * 0.2

        if (n.ripple > 0.02) {
          const rr = n.r + (1 - n.ripple) * 8
          ctx.strokeStyle = `rgba(${color},${(n.ripple * 0.42).toFixed(3)})`
          ctx.beginPath()
          ctx.arc(n.x, n.y, rr, 0, Math.PI * 2)
          ctx.stroke()
        }

        if (n.glow > 0.05) {
          ctx.fillStyle = `rgba(${color},${(n.glow * 0.2).toFixed(3)})`
          ctx.beginPath()
          ctx.arc(n.x, n.y, n.r + 2.4, 0, Math.PI * 2)
          ctx.fill()
        }

        ctx.fillStyle = `rgba(${color},${(0.68 + n.glow * 0.32).toFixed(3)})`
        ctx.beginPath()
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2)
        ctx.fill()
      }

      if (!still) raf = requestAnimationFrame(draw)
    }

    const onResize = () => {
      init()
      if (still) draw()
    }

    init()
    draw()
    window.addEventListener('resize', onResize)
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerdown', onPointerDown, { passive: true })
    document.addEventListener('mouseleave', onPointerLeave)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('mouseleave', onPointerLeave)
    }
  }, [color, linkDist, ambientInterval, ambientBurst])

  return <canvas ref={ref} aria-hidden="true" />
}
