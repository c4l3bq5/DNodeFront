import { useEffect, useRef, useState } from 'react'

import NetworkBackground from '../NetworkBackground/NetworkBackground'
import WhyChoose from '../WhyChoose/WhyChoose'
import Testimonials from '../Testimonials/Testimonials'
import SystemHub from '../SystemHub/SystemHub'
import { Sun, Moon, Menu, X, Stethoscope, Building2, Star, Check, MessageCircle,ChevronDown } from 'lucide-react'
import './LandingPage.css'

const CONTACT = 'contacto@dentalnode.app' // ← cambiar por el correo real
const PRICE = '$XX' // ← cambiar por el precio real
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const onScroll = (fn) => {
  fn(); addEventListener('scroll', fn, { passive: true }); addEventListener('resize', fn)
  return () => { removeEventListener('scroll', fn); removeEventListener('resize', fn) }
}

const NAV = [['#como', 'Cómo funciona'], ['#funciones', 'Funciones'], ['#sistema', 'Sistema'], ['#planes', 'Planes'], ['#faq', 'FAQ']]
const FLOATS = [
  [{ top: '24%', left: '6%' }, 'Cita confirmada', 'Agenda por consultorio y horario'],
  [{ top: '30%', right: '6%' }, 'Pacientes y tratamientos', 'Historial clínico y categorías'],
  [{ bottom: '27%', left: '9%' }, 'Stock bajo', 'Categorías de insumos al día'],
  [{ bottom: '22%', right: '8%' }, 'Pago registrado', 'Presupuestos, contratos e impuestos'],
]
const STATS = [['100% online', 'sin descargas'], ['14 días', 'de prueba gratis'], ['Notificaciones', 'alertas y recordatorios']]

const MODULES = [
  ['Pacientes y médicos', ['Expediente del paciente', 'Asignación de médicos y roles', 'Datos de la clínica centralizados']],
  ['Agenda y consultorios', ['Gestión de consultorios', 'Horarios de atención por doctor', 'Notificaciones y recordatorios']],
  ['Tratamientos', ['Categorías de tratamientos', 'Registro clínico ordenado', 'Ligados a presupuestos e insumos']],
  ['Presupuestos y contratos', ['Presupuesto por paciente', 'Contratos listos para aprobar', 'Todo vinculado en un clic']],
  ['Pagos e impuestos', ['Múltiples métodos de pago', 'Impuestos aplicables configurables', 'Reportes de ingresos al día']],
  ['Inventario y reportes', ['Categorías de insumos', 'Control de stock y alertas', 'Reportes claros de tu clínica']],
]
const CYCLE = [
  ['Pacientes', 'Pacientes y médicos', ['Expediente del paciente', 'Médicos y usuarios con roles', 'Datos de la clínica en orden']],
  ['Agenda', 'Agenda y consultorios', ['Horarios de atención configurables', 'Consultorios sin cruces', 'Alertas y recordatorios']],
  ['Tratamientos', 'Tratamientos', ['Categorías de tratamientos', 'Historial por paciente', 'Conectado a insumos y pagos']],
  ['Contratos', 'Presupuestos y contratos', ['Presupuesto detallado', 'Contratos vinculados', 'Sin capturas duplicadas']],
  ['Pagos', 'Pagos e impuestos', ['Métodos de pago aceptados', 'Impuestos configurables', 'Control de cobros al instante']],
  ['Inventario', 'Inventario y reportes', ['Categorías de insumos', 'Alertas de reposición', 'Reportes de tu clínica']],
]
const PLANS = [
  {
    name: 'Consultorio',
    Icon: Stethoscope,
    desc: 'Diseñado para odontólogos independientes y consultorios con 1 sillón.',
    cta: 'Comenzar prueba gratis (14 días)',
    href: 'https://app.dentalnode.com',
    features: [
      ['Hasta 2 odontólogos / usuarios'],
      ['Agenda sincronizada con Google Calendar'],
      ['Recordatorios de citas por correo Gmail'],
      ['Expediente clínico y fichas de pacientes'],
      ['Presupuestos y contratos imprimibles'],
      ['Gestión de cobros, saldos y recibos'],
      ['Catálogo de tratamientos y tarifas'],
      ['Inventario básico de materiales'],
      ['Soporte técnico vía WhatsApp y correo'],
      ['Kárdex clínico de egresos por doctor', false, true],
      ['Alertas de stock mínimo', false, true],
      ['Odontólogos ilimitados', false, true],
    ],
  },
  {
    name: 'Clínica Especializada',
    Icon: Building2,
    featured: true,
    badge: 'Más elegido',
    desc: 'Para clínicas dentales que buscan máxima eficiencia, orden y control total.',
    cta: 'Comenzar prueba gratis (14 días)',
    href: 'https://app.dentalnode.com',
    features: [
      ['Odontólogos y personal ILIMITADOS', true],
      ['Todo lo del plan Consultorio'],
      ['Kárdex clínico de egresos por odontólogo', true],
      ['Alertas automáticas de stock mínimo', true],
      ['Roles avanzados (Director, Doctor, Recepción)'],
      ['Reportes de productividad e ingresos por doctor'],
      ['Multi-sucursal y multi-sillón'],
      ['Recordatorios automáticos por correo Gmail'],
      ['Soporte robusto prioritario', true],
    ],
  },
  {
    name: 'Cadenas & Redes',
    Icon: Star,
    desc: 'Solución a medida para redes de clínicas, franquicias y centros médicos.',
    cta: 'Hablar con un asesor',
    href: '#contacto',
    contact: true,
    features: [
      ['Todo lo del plan Clínica Especializada'],
      ['Base de datos y servidor dedicado'],
      ['Migración asistida desde otros sistemas o Excel'],
      ['Capacitación para doctores y personal clínico'],
      ['Integraciones personalizadas y API'],
      ['Gerente de cuenta exclusivo'],
      ['Acuerdo de disponibilidad (SLA 99.9%)'],
    ],
  },
]
const FAQS = [
  [
    '¿Cómo funcionan los 14 días de prueba gratis?',
    'Creas tu cuenta en minutos y accedes al sistema completo sin compromiso. Al terminar los 14 días eliges el plan que mejor se adapte a tu clínica.',
  ],
  [
    '¿Qué diferencia hay entre el plan Consultorio y Clínica Especializada?',
    'Consultorio está pensado para odontólogos independientes (hasta 2 usuarios y 1 sillón). Clínica Especializada incluye usuarios ilimitados, multi-sillón, roles avanzados, reportes por doctor, alertas de stock mínimo y kárdex clínico de egresos.',
  ],
  [
    '¿Cómo funciona la sincronización con Google Calendar y los recordatorios?',
    'Cada cita agendada en DentalNode se sincroniza automáticamente con Google Calendar y envía recordatorios por correo Gmail a tus pacientes para reducir inasistencias.',
  ],
  [
    '¿Cómo me ayuda el módulo de Inventario y Kárdex?',
    'Organizas tus materiales por categorías, registras los egresos por cada odontólogo y recibes alertas automáticas cuando un insumo llega a su stock mínimo.',
  ],
  [
    '¿Puedo generar presupuestos, contratos y controlar saldos?',
    'Sí. Armas el presupuesto desde tu catálogo de tratamientos, lo vinculas al contrato imprimible del paciente y registras cobros parciales o totales con tus impuestos configurados.',
  ],
  [
    '¿Puedo limitar lo que ve mi recepcionista y cada doctor?',
    'Sí. Con Usuarios y Roles defines permisos específicos (Director, Doctor, Recepción) para proteger la información financiera y clínica de tu consultorio.',
  ],
  [
    '¿Necesito instalar algo o funciona desde cualquier dispositivo?',
    'No instalas nada. DentalNode es 100% online y funciona desde el navegador de tu laptop, tablet o celular con sincronización en tiempo real.',
  ],
  [
    '¿Qué tan seguros están mis datos y qué soporte ofrecen?',
    'Toda la información viaja cifrada (SSL/TLS) con respaldos automáticos diarios exclusivos para tu clínica. Además cuentas con soporte técnico directo vía WhatsApp y correo.',
  ],
]

const N = CYCLE.length
const SPAN = (360 * (N - 1)) / N
const R = 44.23

const labelPos = (k) => {
  const a = ((-90 + k * (360 / N)) * Math.PI) / 180
  const c = Math.cos(a), s = Math.sin(a)
  const tx = c > 0.3 ? 'var(--lo, 22px)' : c < -0.3 ? 'calc(-100% - var(--lo, 22px))' : '-50%'
  const ty = s < -0.9 ? 'calc(-100% - 16px)' : s > 0.9 ? '16px' : '-50%'
  return { left: `${50 + R * c}%`, top: `${50 + R * s}%`, transform: `translate(${tx}, ${ty})` }
}


const Logo = ({ className = '', style }) => <i className={`lg ${className}`} style={style} role="img" aria-label="DentalNode" />

function Navbar({ theme, toggle }) {
  const [open, setOpen] = useState(false)
  const dark = theme === 'dark'
  return (
    <nav className={open ? 'open' : ''}>
      <a href="#" aria-label="DentalNode" onClick={() => setOpen(false)}><Logo /></a>
      <div className="nl">{NAV.map(([h, t]) => <a key={h} href={h}>{t}</a>)}</div>
      <div className="nr">
        <button className="tb" onClick={toggle} aria-label={dark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}>
          {dark ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        <a className="btn b2 nav-login" href="https://app.dentalnode.com">Iniciar sesión</a>
        <a className="btn b1 nav-cta" href="#planes">Probar gratis</a>
        <button
          className="tb nav-menu"
          onClick={() => setOpen(!open)}
          aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={open}
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>
      {open && (
        <div className="nm">
          {NAV.map(([h, t]) => <a key={h} href={h} onClick={() => setOpen(false)}>{t}</a>)}
          <a href="https://app.dentalnode.com" onClick={() => setOpen(false)}>Iniciar sesión</a>
        </div>
      )}
    </nav>
  )
}

function Hero() {
  const ref = useRef(null)
  useEffect(() => onScroll(() => {
    const el = ref.current
    el.style.setProperty('--p', clamp(scrollY / (el.offsetHeight - innerHeight * 0.55)))
  }), [])
  return (
    <header className="hw" ref={ref}>
      <div className="hs"><div className="hc">
        <NetworkBackground />
      </div></div>
      <div className="hl">
        {FLOATS.map(([pos, t, d]) => <div className="fc" style={pos} key={t}><b>{t}</b><span>{d}</span></div>)}
        <div className="hi">
          <h1>Organiza tu clínica, cobra a tiempo y centraliza cada paciente</h1>
          <p>Pacientes, agenda, médicos, tratamientos, presupuestos, contratos, pagos, inventario y reportes en un solo lugar.</p>
          <a className="btn b1" href="#planes">Probar 14 días gratis</a>
          <a className="btn b2" href="#contacto">Agendar una demo</a>
        </div>
        <div className="st">{STATS.map(([b, t]) => <div key={b}><b>{b}</b>{t}</div>)}</div>
      </div>
    </header>
  )
}



const Modules = () => (
  <section className="s" id="funciones"><div className="w">
    <div className="c"><h2>Lo que tu clínica necesita, en un solo sistema</h2><p>Pensado para odontólogos, desde la primera cita hasta el último material.</p></div>
    <div className="mg">{MODULES.map(([t, li]) => <div key={t}><h3>{t}</h3><ul>{li.map((x) => <li key={x}>{x}</li>)}</ul></div>)}</div>
  </div></section>
)

function Cycle() {
  const ref = useRef(null), arc = useRef(null), dot = useRef(null)
  const [s, setS] = useState(0)
  useEffect(() => onScroll(() => {
    const el = ref.current
    const p = clamp(-el.getBoundingClientRect().top / (el.offsetHeight - innerHeight))
    const a = ((-90 + p * SPAN) * Math.PI) / 180
    arc.current.style.strokeDashoffset = 1445 * (1 - (p * SPAN) / 360)
    dot.current.setAttribute('cx', 260 + 230 * Math.cos(a))
    dot.current.setAttribute('cy', 260 + 230 * Math.sin(a))
    setS(Math.round(p * (N - 1)))
  }), [])
  return (
    <div className="cw" id="funciones" ref={ref}><div className="cs">
      <NetworkBackground linkDist={140} />
      <div className="cth c">
        <h2>Lo que tu clínica necesita, en un solo sistema</h2>
        <p>Pensado para odontólogos, desde la primera cita hasta el último material.</p>
      </div>
      <div className="rg">
        <svg viewBox="0 0 520 520">
          <circle cx="260" cy="260" r="230" fill="none" stroke="var(--ln)" strokeWidth="1.5" />
          <circle ref={arc} cx="260" cy="260" r="230" fill="none" stroke="var(--ink)" strokeWidth="2" strokeDasharray="1445" strokeDashoffset="1445" transform="rotate(-90 260 260)" />
          <circle ref={dot} cx="260" cy="30" r="9" fill="var(--btn)" />
        </svg>
        {CYCLE.map(([l], i) => <span key={l} className={'lb' + (i === s ? ' on' : '')} style={labelPos(i)}>{l}</span>)}
        <div className="ct" key={s}>
          <h3>{CYCLE[s][1]}</h3>
          <ul>{CYCLE[s][2].map((x) => <li key={x}>{x}</li>)}</ul>
        </div>
      </div>
    </div></div>
  )
}

const Trust = () => (
  <section className="s" id="confianza"><div className="w">
    <div className="c"><h2>Así se vive en una clínica</h2></div>
    <div className="tg">
      <div className="q">
        <p>“La sincronización de la agenda con Google Calendar y el envío de recordatorios automáticos por correo nos ayudaron a organizar las consultas sin cruces de horarios. Ahora tenemos un control claro de las citas, los egresos de materiales de cada doctor y los presupuestos de los pacientes en un solo lugar.”</p>
        <small>Clínica dental usuaria de DentalNode</small>
      </div>
      <div><b>14 días</b><span>de prueba gratis</span></div>
      <div><b>100%</b><span>online, sin instalar nada</span></div>
      <div><b>Google</b><span>Calendar sincronizado</span></div>
      <div className="d">Aquí va el logo<br />de tu clínica</div>
    </div>
  </div></section>
)

function Pricing() {
  const [selected, setSelected] = useState(null)

  return (
    <section className="s" id="planes" onClick={() => setSelected(null)}>
      <div className="w">
        <div className="c">
          <h2>Planes para cada consultorio o clínica</h2>
          <p>Elige la modalidad ideal según el tamaño y las necesidades de tu equipo odontológico.</p>
        </div>

        <div className={'plans' + (selected !== null ? ' has-sel' : '')}>
          {PLANS.map(({ name, Icon, featured, badge, desc, cta, href, contact, features }, idx) => {
            const isSel = selected === idx
            return (
              <article
                key={name}
                onClick={(e) => {
                  e.stopPropagation()
                  setSelected(isSel ? null : idx)
                }}
                className={
                  'plan-card' +
                  (featured ? ' feat' : '') +
                  (isSel ? ' sel' : '')
                }
              >
                {badge && <span className="plan-badge">{badge}</span>}

                <div className="plan-head">
                  <div className="plan-ico" aria-hidden="true">
                    <Icon size={22} strokeWidth={1.8} />
                  </div>
                  <h3>{name}</h3>
                  <p>{desc}</p>
                </div>

                <ul className="plan-list">
                  {features.map(([text, bold, excluded]) => (
                    <li key={text} className={excluded ? 'no' : ''}>
                      {excluded
                        ? <X size={15} strokeWidth={2} aria-hidden="true" />
                        : <Check size={15} strokeWidth={2.4} aria-hidden="true" />}
                      <span>{bold ? <b>{text}</b> : text}</span>
                    </li>
                  ))}
                </ul>

                <a
                  className="btn b2"
                  href={href}
                  onClick={(e) => e.stopPropagation()}
                >
                  {contact && <MessageCircle size={16} aria-hidden="true" />}
                  {cta}
                </a>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function Contact() {
  const [f, setF] = useState({ n: '', k: '', e: '', m: '' })
  const on = (k) => (ev) => setF({ ...f, [k]: ev.target.value })
  const send = (ev) => {
    ev.preventDefault()
    const body = `Hola, soy ${f.n}${f.k ? ' de ' + f.k : ''}.\n\n${f.m}\n\nMi correo: ${f.e}`
    location.href = `mailto:${CONTACT}?subject=${encodeURIComponent('Quiero una demo de DentalNode')}&body=${encodeURIComponent(body)}`
  }
  return (
    <section className="s" id="contacto" style={{ background: 'var(--sand)' }}><div className="w cg">
      <div><h2>Cuéntanos de tu clínica</h2><p style={{ marginTop: 18 }}>Redacta tu mensaje y se abrirá tu correo con todo listo para enviar. Te respondemos para agendar tu demo.</p></div>
      <form onSubmit={send}>
        <input placeholder="Tu nombre" required autoComplete="name" value={f.n} onChange={on('n')} />
        <input placeholder="Nombre de tu clínica" value={f.k} onChange={on('k')} />
        <input type="email" placeholder="Tu correo" required autoComplete="email" value={f.e} onChange={on('e')} />
        <textarea placeholder="¿Qué te gustaría resolver? Agenda, pagos, contratos, inventario…" value={f.m} onChange={on('m')} />
        <button className="btn b1" type="submit">Redactar correo</button>
      </form>
    </div></section>
  )
}

function Faq() {
  const [openIdx, setOpenIdx] = useState(0)

  return (
    <section className="s" id="faq">
      <div className="w">
        <div className="c">
          <h2>Preguntas frecuentes</h2>
          <p>Resolvemos las dudas más comunes antes de empezar tu prueba gratuita.</p>
        </div>

        <div className={'fq' + (openIdx !== null ? ' has-open' : '')}>
          {FAQS.map(([q, a], idx) => {
            const isOpen = openIdx === idx
            return (
              <div key={q} className={'fq-item' + (isOpen ? ' open' : '')}>
                <button
                  type="button"
                  className="fq-q"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                >
                  <span>{q}</span>
                  <ChevronDown size={19} strokeWidth={2} aria-hidden="true" />
                </button>
                <div className="fq-a">
                  <div>
                    <p>{a}</p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

const Footer = () => (
  <footer>
    <div className="t">
      <div className="w fl">
        <div className="fb">
          <Logo style={{ width: 84, height: 72 }} />
          <p>Una clínica dental completamente digital.</p>

        </div>

        <div className="fcols">
          <ul>
            <h4>Producto</h4>
            <li><a href="#como">Cómo funciona</a></li>
            <li><a href="#funciones">Funciones</a></li>
            <li><a href="#planes">Planes</a></li>
          </ul>
          <ul>
            <h4>Ayuda</h4>
            <li><a href="#faq">Preguntas frecuentes</a></li>
            <li><a href="#contacto">Contacto</a></li>
            <li><a href="https://app.dentalnode.com">Iniciar sesión</a></li>
          </ul>
          <ul>
            <h4>Legal</h4>
            <li><a href="#">Privacidad</a></li>
            <li><a href="#">Términos de servicio</a></li>
          </ul>
        </div>
      </div>
    </div>

    <div className="bt">
      <div className="w">
        <span>© 2026 DentalNode</span>
        <span>Español</span>
      </div>
    </div>
  </footer>
)

export default function LandingPage() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'light')
  useEffect(() => { document.documentElement.dataset.theme = theme }, [theme])
  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    const root = document.documentElement

    root.classList.add('theme-fade')
    setTheme(next)
    try { localStorage.setItem('dn-theme', next) } catch { /* sin almacenamiento */ }

    clearTimeout(root._tf)
    root._tf = setTimeout(() => root.classList.remove('theme-fade'), 680)
  }
  return (
    <>
      <Navbar theme={theme} toggle={toggle} />
      <Hero /><WhyChoose /><Cycle /><Testimonials /><SystemHub /><Pricing /><Contact /><Faq /><Footer />
    </>
  )
}