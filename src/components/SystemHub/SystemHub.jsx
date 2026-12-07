import { useEffect, useRef, useState } from 'react'
import { Check, Pause, Play } from 'lucide-react'
import './SystemHub.css'

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
const reduceMotion =
  typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

const NODES = [
  {
    id: 'pacientes',
    name: 'Pacientes',
    cx: 104,
    cy: 88,
    labelY: 34,
    path: 'M 142 88 L 204 88 Q 218 88 218 102 L 218 198 Q 218 212 232 212 L 260 212',
    eventTitle: 'Paciente registrado',
    updates: ['Datos de la clínica', 'Tratamientos', 'Presupuestos', 'Contratos'],
  },
  {
    id: 'agenda',
    name: 'Agenda',
    cx: 300,
    cy: 82,
    labelY: 28,
    path: 'M 300 120 L 300 189',
    eventTitle: 'Cita agendada',
    updates: ['Consultorios', 'Horarios de atención', 'Notificaciones', 'Médicos'],
  },
  {
    id: 'tratamientos',
    name: 'Tratamientos',
    cx: 496,
    cy: 88,
    labelY: 34,
    path: 'M 458 88 L 396 88 Q 382 88 382 102 L 382 198 Q 382 212 368 212 L 340 212',
    eventTitle: 'Tratamiento aplicado',
    updates: ['Categorías tratamientos', 'Presupuestos', 'Categorías insumos', 'Pagos'],
  },
  {
    id: 'medicos',
    name: 'Médicos',
    cx: 76,
    cy: 235,
    labelY: 294,
    path: 'M 114 235 L 254 235',
    eventTitle: 'Médico asignado',
    updates: ['Usuarios y roles', 'Horarios de atención', 'Consultorios', 'Reportes'],
  },
  {
    id: 'contratos',
    name: 'Contratos',
    cx: 524,
    cy: 235,
    labelY: 294,
    path: 'M 486 235 L 346 235',
    eventTitle: 'Contrato aprobado',
    updates: ['Pacientes', 'Presupuestos', 'Pagos', 'Datos de la clínica'],
  },
  {
    id: 'presupuestos',
    name: 'Presupuestos',
    cx: 104,
    cy: 382,
    labelY: 442,
    path: 'M 142 382 L 204 382 Q 218 382 218 368 L 218 272 Q 218 258 232 258 L 260 258',
    eventTitle: 'Presupuesto emitido',
    updates: ['Tratamientos', 'Impuestos', 'Contratos', 'Pagos'],
  },
  {
    id: 'pagos',
    name: 'Pagos',
    cx: 300,
    cy: 388,
    labelY: 448,
    path: 'M 300 350 L 300 281',
    eventTitle: 'Pago registrado',
    updates: ['Métodos de pago', 'Impuestos', 'Notificaciones', 'Reportes'],
  },
  {
    id: 'inventario',
    name: 'Inventario',
    cx: 496,
    cy: 382,
    labelY: 442,
    path: 'M 458 382 L 396 382 Q 382 382 382 368 L 382 272 Q 382 258 368 258 L 340 258',
    eventTitle: 'Insumo utilizado',
    updates: ['Categorías insumos', 'Stock disponible', 'Notificaciones', 'Reportes'],
  },
]

const INBOUND_DELAYS = [0, 160, 320]
const INBOUND_DURATION = 980
const OUTBOUND_START = 1180
const OUTBOUND_DURATION = 980
const CYCLE_DURATION = 3600

function NodeGlyph({ id }) {
  switch (id) {
    case 'pacientes':
      return (
        <g className="sh-glyph">
          <circle cx="0" cy="-6" r="5.5" className="sh-g-accent-stroke" />
          <path d="M -11 12 C -11 5.5 -6 3 0 3 C 6 3 11 5.5 11 12" className="sh-g-line" fill="none" />
          <circle cx="11" cy="-9" r="3" className="sh-g-dot" />
        </g>
      )
    case 'agenda':
      return (
        <g className="sh-glyph">
          <rect x="-15" y="-12" width="30" height="26" rx="5" className="sh-g-box" />
          <line x1="-15" y1="-3" x2="15" y2="-3" className="sh-g-line" />
          <line x1="-7" y1="-16" x2="-7" y2="-9" className="sh-g-line" />
          <line x1="7" y1="-16" x2="7" y2="-9" className="sh-g-line" />
          <rect x="-9" y="2" width="12" height="4.5" rx="2.2" className="sh-g-accent" />
          <rect x="-9" y="9" width="18" height="2.4" rx="1.2" className="sh-g-muted" />
        </g>
      )
    case 'tratamientos':
      return (
        <g className="sh-glyph">
          <path
            d="M -9 -3 C -9 -10 -4.5 -12 -1 -10.5 C 0 -10 0 -10 1 -10.5 C 4.5 -12 9 -10 9 -3 C 9 3 6.5 12 4 12 C 2.5 12 1.8 7 0 7 C -1.8 7 -2.5 12 -4 12 C -6.5 12 -9 3 -9 -3 Z"
            className="sh-g-box"
          />
          <circle cx="10" cy="-10" r="3" className="sh-g-dot" />
        </g>
      )
    case 'medicos':
      return (
        <g className="sh-glyph">
          <rect x="-14" y="-15" width="28" height="30" rx="6" className="sh-g-box" />
          <line x1="0" y1="-7" x2="0" y2="5" className="sh-g-accent-stroke" />
          <line x1="-6" y1="-1" x2="6" y2="-1" className="sh-g-accent-stroke" />
          <rect x="-8" y="9" width="16" height="2.4" rx="1.2" className="sh-g-muted" />
        </g>
      )
    case 'contratos':
      return (
        <g className="sh-glyph">
          <rect x="-14" y="-16" width="28" height="32" rx="5" className="sh-g-box" />
          <line x1="-8" y1="-8" x2="8" y2="-8" className="sh-g-line" />
          <line x1="-8" y1="-2" x2="6" y2="-2" className="sh-g-line" />
          <path d="M -8 7 Q -4 3 0 7 T 8 6" fill="none" className="sh-g-accent-stroke" />
        </g>
      )
    case 'presupuestos':
      return (
        <g className="sh-glyph">
          <rect x="-14" y="-16" width="28" height="32" rx="5" className="sh-g-box" />
          <line x1="-8" y1="-8" x2="3" y2="-8" className="sh-g-line" />
          <line x1="-8" y1="-2" x2="8" y2="-2" className="sh-g-line" />
          <rect x="-8" y="4" width="16" height="5" rx="2.5" className="sh-g-accent" />
        </g>
      )
    case 'pagos':
      return (
        <g className="sh-glyph">
          <rect x="-16" y="-11" width="32" height="22" rx="4.5" className="sh-g-box" />
          <line x1="-16" y1="-3" x2="16" y2="-3" className="sh-g-line" />
          <rect x="-10" y="3" width="10" height="3.2" rx="1.6" className="sh-g-accent" />
          <circle cx="10" cy="8" r="6.5" className="sh-g-badge" />
          <path d="M 7.5 8.1 L 9.3 10 L 12.8 6.3" className="sh-g-check" />
        </g>
      )
    case 'inventario':
      return (
        <g className="sh-glyph">
          <path d="M 0 -14 L 13 -7 L 13 7 L 0 14 L -13 7 L -13 -7 Z" className="sh-g-box" />
          <path d="M -13 -7 L 0 0 L 13 -7" fill="none" className="sh-g-line" />
          <line x1="0" y1="0" x2="0" y2="14" className="sh-g-line" />
          <circle cx="0" cy="-7" r="2.2" className="sh-g-dot" />
        </g>
      )
    default:
      return null
  }
}

export default function SystemHub() {
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(reduceMotion)
  const pathRefs = useRef([])
  const inboundDotRefs = useRef([])
  const outboundDotRefs = useRef([])
  const rippleRef = useRef(null)
  const glowRef = useRef(null)

  useEffect(() => {
    const resetVisuals = () => {
      inboundDotRefs.current.forEach((dot) => dot && dot.setAttribute('opacity', '0'))
      outboundDotRefs.current.forEach((dot) => dot && dot.setAttribute('opacity', '0'))
      if (rippleRef.current) {
        rippleRef.current.setAttribute('opacity', '0')
        rippleRef.current.setAttribute('r', '46')
      }
      if (glowRef.current) {
        glowRef.current.setAttribute('opacity', '0.85')
      }
    }

    if (paused) {
      resetVisuals()
      return
    }

    let rafId
    const t0 = performance.now()

    const positionDot = (dot, pathEl, progress) => {
      if (!dot || !pathEl) return
      const total = pathEl.getTotalLength()
      const pt = pathEl.getPointAtLength(total * progress)
      dot.setAttribute('cx', pt.x.toFixed(2))
      dot.setAttribute('cy', pt.y.toFixed(2))
    }

    const tick = (now) => {
      const elapsed = now - t0
      const activePath = pathRefs.current[active]

      // 1. Entrada: pulsos desde el módulo seleccionado -> Hub central
      INBOUND_DELAYS.forEach((delay, idx) => {
        const dot = inboundDotRefs.current[idx]
        if (!dot || !activePath) return
        const local = elapsed - delay
        if (local < 0 || local > INBOUND_DURATION) {
          dot.setAttribute('opacity', '0')
          return
        }
        const raw = clamp(local / INBOUND_DURATION)
        const eased = easeInOut(raw)
        const fade = raw < 0.12 ? raw / 0.12 : raw > 0.86 ? (1 - raw) / 0.14 : 1
        positionDot(dot, activePath, eased)
        dot.setAttribute('opacity', clamp(fade).toFixed(2))
      })

      // 2. Onda suave en el hub central
      if (rippleRef.current && glowRef.current) {
        const rippleLocal = elapsed - 840
        if (rippleLocal >= 0 && rippleLocal <= 860) {
          const rp = rippleLocal / 860
          const r = 46 + 24 * (1 - (1 - rp) ** 2)
          rippleRef.current.setAttribute('r', r.toFixed(2))
          rippleRef.current.setAttribute('opacity', ((1 - rp) * 0.45).toFixed(2))
          glowRef.current.setAttribute('opacity', (0.85 + Math.sin(rp * Math.PI) * 0.35).toFixed(2))
        } else {
          rippleRef.current.setAttribute('opacity', '0')
          glowRef.current.setAttribute('opacity', '0.85')
        }
      }

      // 3. Salida: sincronización hacia los otros 7 módulos
      NODES.forEach((_, idx) => {
        const dot = outboundDotRefs.current[idx]
        const pathEl = pathRefs.current[idx]
        if (!dot || !pathEl || idx === active) {
          if (dot) dot.setAttribute('opacity', '0')
          return
        }
        const local = elapsed - OUTBOUND_START
        if (local < 0 || local > OUTBOUND_DURATION) {
          dot.setAttribute('opacity', '0')
          return
        }
        const raw = clamp(local / OUTBOUND_DURATION)
        const eased = easeInOut(raw)
        const fade = raw < 0.12 ? raw / 0.12 : raw > 0.84 ? (1 - raw) / 0.16 : 1
        positionDot(dot, pathEl, 1 - eased)
        dot.setAttribute('opacity', (clamp(fade) * 0.82).toFixed(2))
      })

      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [active, paused])

  useEffect(() => {
    if (paused) return
    const id = setInterval(() => {
      setActive((prev) => (prev + 1) % NODES.length)
    }, CYCLE_DURATION)
    return () => clearInterval(id)
  }, [paused, active])

  const current = NODES[active]

  return (
    <section className="s sh-section" id="sistema">
      <div className="w hg">
        <div className="sh-copy">
          <h2>
            Un dato, <em>todo el sistema</em>
          </h2>
          <p>
            Registras una vez y DentalNode conecta pacientes, agenda, tratamientos, presupuestos,
            contratos, pagos e inventario con la configuración de tu clínica. Toca un módulo para ver
            qué se actualiza.
          </p>
          <ul>
            <li>Consultorios, horarios, impuestos y métodos de pago centralizados</li>
            <li>Pacientes, tratamientos, presupuestos, contratos y pagos sincronizados</li>
            <li>Usuarios, roles, notificaciones y reportes siempre al día</li>
          </ul>
          <a className="btn b1" href="#planes">
            Probar 14 días gratis
          </a>
        </div>

        <div className="sh-stage-wrap">
          <div className="sh-stage">
            <svg
              viewBox="0 0 600 475"
              role="img"
              aria-label="Diagrama: Pacientes, Agenda, Tratamientos, Médicos, Contratos, Presupuestos, Pagos e Inventario conectados al centro de DentalNode"
            >
              <defs>
                <radialGradient id="sh-hub-glow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="var(--tl)" stopOpacity="0.38" />
                  <stop offset="45%" stopColor="var(--tl)" stopOpacity="0.14" />
                  <stop offset="78%" stopColor="var(--tl)" stopOpacity="0.03" />
                  <stop offset="100%" stopColor="var(--tl)" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="sh-node-active" cx="50%" cy="35%" r="65%">
                  <stop offset="0%" stopColor="var(--sf)" />
                  <stop offset="100%" stopColor="var(--mint)" />
                </radialGradient>
                <filter id="sh-hub-shadow" x="-30%" y="-30%" width="160%" height="160%">
                  <feDropShadow dx="0" dy="8" stdDeviation="12" floodColor="#14231F" floodOpacity="0.09" />
                </filter>
                <filter id="sh-node-shadow" x="-25%" y="-25%" width="150%" height="150%">
                  <feDropShadow dx="0" dy="6" stdDeviation="10" floodColor="#14231F" floodOpacity="0.07" />
                </filter>
              </defs>

              {/* Marco técnico exterior: 4 escuadras + 4 marcas centrales */}
              <g className="sh-reticle" aria-hidden="true">
                <path d="M 0.75 15 L 0.75 0.75 L 15 0.75" />
                <path d="M 585 0.75 L 599.25 0.75 L 599.25 15" />
                <path d="M 0.75 460 L 0.75 474.25 L 15 474.25" />
                <path d="M 585 474.25 L 599.25 474.25 L 599.25 460" />
                <line x1="300" y1="0" x2="300" y2="14" />
                <line x1="300" y1="461" x2="300" y2="475" />
                <line x1="0" y1="235" x2="14" y2="235" />
                <line x1="586" y1="235" x2="600" y2="235" />
              </g>

              {/* Resplandor ambiental detrás del hub */}
              <circle
                ref={glowRef}
                cx="300"
                cy="235"
                r="142"
                fill="url(#sh-hub-glow)"
                opacity="0.85"
                aria-hidden="true"
              />

              {/* Conectores ortogonales con codos redondeados */}
              <g aria-hidden="true">
                {NODES.map((node, i) => (
                  <path
                    key={node.id}
                    ref={(el) => {
                      pathRefs.current[i] = el
                    }}
                    d={node.path}
                    className={'sh-path' + (i === active ? ' on' : '')}
                  />
                ))}
              </g>

              {/* Pulsos viajeros */}
              <g aria-hidden="true">
                {NODES.map((_, idx) => (
                  <circle
                    key={`out-${idx}`}
                    ref={(el) => {
                      outboundDotRefs.current[idx] = el
                    }}
                    r="3.2"
                    className="sh-pulse sh-pulse-out"
                    opacity="0"
                  />
                ))}
                {INBOUND_DELAYS.map((_, idx) => (
                  <circle
                    key={`in-${idx}`}
                    ref={(el) => {
                      inboundDotRefs.current[idx] = el
                    }}
                    r="4"
                    className="sh-pulse sh-pulse-in"
                    opacity="0"
                  />
                ))}
              </g>

              {/* Onda expansiva en el hub */}
              <circle
                ref={rippleRef}
                cx="300"
                cy="235"
                r="46"
                className="sh-ripple"
                opacity="0"
                aria-hidden="true"
              />

              {/* Medallón central de DentalNode (muela + red de nodos conectada) */}
              <g className="sh-hub" transform="translate(300, 235)" aria-hidden="true">
                <circle r="46" className="sh-hub-disc" filter="url(#sh-hub-shadow)" />
                <circle r="39" className="sh-hub-inner-ring" />
                <path
                  d="M -14 -6 C -14 -16 -7 -19 -2 -17 C 0 -16 0 -16 2 -17 C 7 -19 14 -16 14 -6 C 14 4 10 17 6.5 17 C 4.2 17 3.2 10 0 10 C -3.2 10 -4.2 17 -6.5 17 C -10 17 -14 4 -14 -6 Z"
                  className="sh-hub-tooth"
                />
                <path d="M -5.5 -6 L 0 -1.5 L 5.5 -6 M 0 -1.5 L 0 5" className="sh-hub-links" />
                <circle cx="-5.5" cy="-6" r="2.1" className="sh-hub-node" />
                <circle cx="5.5" cy="-6" r="2.1" className="sh-hub-node" />
                <circle cx="0" cy="-1.5" r="2.1" className="sh-hub-node" />
                <circle cx="0" cy="5" r="2.1" className="sh-hub-node" />
              </g>

              {/* 8 nodos circulares + etiquetas */}
              {NODES.map((node, i) => {
                const isOn = i === active
                return (
                  <g
                    key={node.id}
                    className={'sh-node' + (isOn ? ' on' : '')}
                    role="button"
                    tabIndex={0}
                    aria-pressed={isOn}
                    aria-label={`${node.name}: ${node.eventTitle}`}
                    onClick={() => setActive(i)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        setActive(i)
                      }
                    }}
                  >
                    <g
                      className="sh-node-circle-wrap"
                      style={{ transformOrigin: `${node.cx}px ${node.cy}px` }}
                    >
                      <circle cx={node.cx} cy={node.cy} r="43" className="sh-node-halo" />
                      <circle cx={node.cx} cy={node.cy} r="38" className="sh-node-disc" />
                      <g transform={`translate(${node.cx}, ${node.cy})`}>
                        <NodeGlyph id={node.id} />
                      </g>
                    </g>
                    <text x={node.cx} y={node.labelY} className="sh-node-label">
                      {node.name}
                    </text>
                  </g>
                )
              })}
            </svg>
          </div>

          <div className="sh-footer">
            <div className="sh-state" key={current.id}>
              <p className="sh-state-kicker">{current.eventTitle} · actualiza</p>
              <ul className="sh-chips">
                {current.updates.map((chip) => (
                  <li key={chip} className="sh-chip">
                    <Check size={12} strokeWidth={2.5} aria-hidden="true" />
                    <span>{chip}</span>
                  </li>
                ))}
              </ul>
            </div>
            <button
              type="button"
              className="sh-toggle"
              onClick={() => setPaused((p) => !p)}
              aria-pressed={paused}
              aria-label={paused ? 'Reanudar animación' : 'Pausar animación'}
            >
              {paused ? <Play size={14} fill="currentColor" /> : <Pause size={14} fill="currentColor" />}
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
