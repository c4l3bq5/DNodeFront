import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Calendar, Mail, Sparkles } from 'lucide-react'
import './WhyChoose.css'

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))

/* ---------- Escenas (gráficos que ilustran cada punto) ---------- */
const DAYS = [['Lun', 7], ['Mar', 8], ['Mié', 9], ['Jue', 10], ['Vie', 11]]
// [columna, top %, alto %, texto, variante]
const EVENTS = [
    [0, 6, 26, '9:00 Limpieza', ''], [0, 50, 24, '11:30 Control', 'a'],
    [1, 20, 32, '10:00 Ortodoncia', ''], [2, 4, 24, '8:30 Resina', 'a'],
    [2, 44, 30, '11:00 Extracción', ''], [3, 28, 28, '10:30 Blanqueamiento', ''],
    [4, 10, 24, '9:30 Revisión', 'a'], [4, 54, 26, '12:00 Limpieza', ''],
]

const Agenda = () => (
    <div className="wc-card">
        <div className="wc-top"><b>Diciembre 2026</b><span className="wc-chip"><Calendar size={13} /> Consultorio 1</span></div>
        <div className="wc-cal">
            {DAYS.map(([d, n], c) => (
                <div className="wc-col" key={d}>
                    <small>{d} <b>{n}</b></small>
                    <div className="wc-cc">
                        {EVENTS.filter((e) => e[0] === c).map(([, t, h, l, v]) => (
                            <div key={l} className={'wc-ev ' + v} style={{ top: t + '%', height: h + '%' }}>{l}</div>
                        ))}
                    </div>
                </div>
            ))}
        </div>
        <div className="wc-toast"><Mail size={16} /><span><b>Notificación enviada</b><br />recordatorio al paciente</span></div>
    </div>
)

const STOCK = [['Resina A2', 72], ['Anestesia', 45], ['Guantes', 14]]
const EGRESOS = [40, 65, 30, 80, 55, 70, 35]

const Inventario = () => (
    <div className="wc-card">
        <div className="wc-top"><b>Categorías de insumos</b><span className="wc-chip">Esta semana</span></div>
        {STOCK.map(([n, w]) => (
            <div className="wc-row" key={n}>
                <span>{n}</span>
                <div className={'wc-b' + (w < 20 ? ' lo' : '')}><i style={{ '--w': w + '%' }} /></div>
                {w < 20 ? <em className="wc-warn">Stock bajo</em> : <span className="wc-mut">{w}%</span>}
            </div>
        ))}
        <p className="wc-cap">Consumo y reportes por categoría</p>
        <div className="wc-bars">{EGRESOS.map((h, i) => <i key={i} style={{ '--h': h + '%' }} />)}</div>
    </div>
)

const Pagos = () => (
    <div className="wc-card">
        <div className="wc-top"><b>Pago registrado</b><em className="wc-ok">Aprobado</em></div>
        <p className="wc-cap">Presupuesto y contrato · Tarjeta</p>
        {[['Limpieza dental', '150'], ['Resina · pieza 14', '280']].map(([a, b]) => (
            <div className="wc-ln" key={a}><span>{a}</span><span>{b}</span></div>
        ))}
        <div className="wc-ln wc-tot"><span>Total (con impuestos)</span><span>430</span></div>
        <div className="wc-top" style={{ marginTop: 20 }}>
            <span className="wc-mut">Contrato vinculado</span><span className="wc-pill">Ver reporte</span>
        </div>
    </div>
)

const Tratamientos = () => {
    const teeth = Array.from({ length: 8 }, (_, i) => ({ x: 22 + i * 47, y: 64 + 30 * (1 - ((i - 3.5) / 3.5) ** 2) }))
    const t = teeth[5]
    return (
        <div className="wc-xr">
            <div className="wc-top"><b>Tratamientos</b><span className="wc-chip wc-dk"><Sparkles size={13} /> Por categoría</span></div>
            <svg viewBox="0 0 400 210" role="img" aria-label="Arcada dental con una pieza en seguimiento de tratamiento">
                {teeth.map((p, i) => <rect key={i} x={p.x} y={p.y} width="38" height="64" rx="15" fill="rgba(220,232,227,.08)" stroke="rgba(220,232,227,.45)" />)}
                <rect x={t.x - 7} y={t.y - 7} width="52" height="78" rx="10" fill="none" stroke="#7FD1B9" strokeWidth="2" strokeDasharray="5 4" />
                <path d={`M${t.x + 19} ${t.y - 7}V24`} fill="none" stroke="#7FD1B9" />
                <text x={t.x + 19} y="16" textAnchor="middle" fill="#7FD1B9" fontSize="13">Pieza en tratamiento</text>
            </svg>
            <p className="wc-cap">Ligado al paciente, médico asignado y presupuesto.</p>
        </div>
    )
}

/* ---------- Contenido de cada paso ---------- */
const STEPS = [
    {
        tab: 'Agenda', Scene: Agenda, title: 'Agenda, consultorios y horarios',
        text: 'Configura tus consultorios, días y horarios de atención, y activa notificaciones automáticas para evitar cruces.',
        bullets: ['Horarios de atención por médico', 'Gestión de consultorios', 'Notificaciones y recordatorios']
    },
    {
        tab: 'Inventario', Scene: Inventario, title: 'Insumos organizados por categoría',
        text: 'Controla existencias por categoría de insumos, detecta stock bajo a tiempo y revisa reportes claros de consumo.',
        bullets: ['Categorías de insumos', 'Alertas de stock bajo', 'Reportes por clínica']
    },
    {
        tab: 'Pagos', Scene: Pagos, title: 'Presupuestos, contratos y pagos',
        text: 'Del presupuesto al contrato y al pago final, con métodos de pago e impuestos configurados para tu clínica.',
        bullets: ['Presupuestos y contratos', 'Métodos de pago aceptados', 'Impuestos aplicables al día']
    },
    {
        tab: 'Tratamientos', Scene: Tratamientos, title: 'Pacientes, médicos y tratamientos',
        text: 'Ordena tus tratamientos por categoría, asigna médicos y controla permisos desde Usuarios y Roles.',
        bullets: ['Categorías de tratamientos', 'Médicos, usuarios y roles', 'Datos generales de tu clínica']
    },
]

export default function WhyChoose() {
    const ref = useRef(null)
    const [i, setI] = useState(0)

    useEffect(() => {
        const f = () => {
            const el = ref.current
            const p = clamp(-el.getBoundingClientRect().top / (el.offsetHeight - innerHeight))
            el.style.setProperty('--wp', p)
            setI(Math.min(STEPS.length - 1, Math.floor(p * STEPS.length)))
        }
        f(); addEventListener('scroll', f, { passive: true }); addEventListener('resize', f)
        return () => { removeEventListener('scroll', f); removeEventListener('resize', f) }
    }, [])

    const go = (k) => {
        const el = ref.current
        const len = el.offsetHeight - innerHeight
        scrollTo({ top: el.getBoundingClientRect().top + scrollY + (len * (k + 0.5)) / STEPS.length, behavior: 'smooth' })
    }
    const s = STEPS[i]

    return (
        <section className="wc" id="porque" ref={ref} style={{ '--n': STEPS.length }}>
            <div className="wc-st">
                <div className="wc-vis" aria-hidden="true">
                    {STEPS.map(({ Scene }, k) => <div key={k} className={'wc-sc' + (k === i ? ' on' : '')}><Scene /></div>)}
                </div>
                <div className="wc-tx">
                    <h2>¿Por qué elegir DentalNode?</h2>
                    <div className="wc-tabs" role="tablist">
                        {STEPS.map(({ tab }, k) => (
                            <button key={tab} role="tab" aria-selected={k === i} className={k === i ? 'on' : ''} onClick={() => go(k)}>{tab}</button>
                        ))}
                    </div>
                    <div className="wc-bar"><i /></div>
                    <div className="wc-body" key={i}>
                        <h3>{s.title}</h3>
                        <p>{s.text}</p>
                        <ul>{s.bullets.map((b) => <li key={b}>{b}</li>)}</ul>
                        {i === STEPS.length - 1 && (
                            <a className="wc-more" href="#planes">
                                <span><ArrowRight size={20} /></span>Probar 14 días gratis
                            </a>
                        )}
                    </div>
                </div>
            </div>
        </section>
    )
}