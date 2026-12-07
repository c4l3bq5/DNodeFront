import { useState } from 'react'
import './Testimonials.css'

/* Para añadir una clínica: agrega un objeto a CLINICS y guarda su foto y su logo en /public/clinicas/.
   Cada clínica ocupa una fila (foto con reseña + logo); las filas se alternan de lado solas. */
const CLINICS = [
    {
        name: 'Clínica Dental D.Antezana',
        role: 'Odontología Integral y Especializada',
        quote:
            'La sincronización de la agenda con Google Calendar y el envío de recordatorios automáticos por correo nos ayudaron a organizar las consultas sin cruces de horarios. Ahora tenemos un control claro de las citas, los egresos de materiales de cada doctor y los presupuestos de los pacientes en un solo lugar.',
        photo: '/clinicas/antezana.jpg',
        logo: '/public/descarga.png',
    },
]

// Si la foto no existe todavía, se muestra un fondo verde con la inicial de la clínica
function Photo({ src, name }) {
    const [bad, setBad] = useState(!src)
    return bad
        ? <div className="tc-ph tc-fb" aria-hidden="true">{name[0]}</div>
        : <img className="tc-ph" src={src} alt="" loading="lazy" onError={() => setBad(true)} />
}

// Si el logo no existe todavía, se muestra el nombre de la clínica en texto
function LogoTile({ c }) {
    const [bad, setBad] = useState(!c.logo)
    return (
        <div className="tc-logo">
            {bad ? <span className="tc-nm">{c.name}</span> : <img src={c.logo} alt={c.name} loading="lazy" onError={() => setBad(true)} />}
            <small>{c.role}</small>
        </div>
    )
}

const Review = ({ c }) => (
    <figure className="tc-card">
        <Photo src={c.photo} name={c.name} />
        <figcaption>
            <blockquote>“{c.quote}”</blockquote>
            <cite>{c.name}</cite>
        </figcaption>
    </figure>
)

export default function Testimonials() {
    return (
        <section className="s" id="confianza"><div className="w">
            <div className="c">
                <h2>Cómo se utiliza DentalNode en consulta</h2>
                <p>Resultados reales en la gestión diaria del consultorio dental.</p>
            </div>
            <div className="tc-grid">
                {CLINICS.map((c, i) => i % 2 === 0
                    ? [<Review key={c.name + 'r'} c={c} />, <LogoTile key={c.name + 'l'} c={c} />]
                    : [<LogoTile key={c.name + 'l'} c={c} />, <Review key={c.name + 'r'} c={c} />])}
            </div>
        </div></section>
    )
}