import { Link } from 'react-router-dom'
import { Crown, Instagram, Mail, MapPin, Music2, Phone, Twitter } from 'lucide-react'

const destinationLinks = [
  { to: '/destinos?category=lago', label: 'Lago Titicaca y altiplano' },
  { to: '/destinos?category=montana', label: 'Montañas y cumbres' },
  { to: '/destinos?category=cultura', label: 'Cultura e historia' },
  { to: '/destinos?category=gastronomia', label: 'Sabores paceños' },
]

const helpLinks = [
  { to: '/nosotros', label: 'Sobre nosotros' },
  { to: '/mis-reservas', label: 'Gestionar mi reserva' },
  { to: '/login', label: 'Acceder a mi cuenta' },
  { to: '/registro', label: 'Crear una cuenta' },
]

export function Footer() {
  return (
    <footer className="mt-24 border-t border-forest-900/10 bg-forest-900 text-sand-100">
      <div className="container-page grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-1">
          <Link to="/" className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-2xl bg-gold-400 text-forest-950">
              <Crown className="size-5" aria-hidden />
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-display text-2xl font-semibold text-white">Lion Palace</span>
              <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.28em] text-gold-300">
                La Paz · Bolivia
              </span>
            </span>
          </Link>
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-sand-200/70">
            Experiencias por el departamento de La Paz: Titicaca, Cordillera Real, Yungas y
            Amazonía. Alojamientos con alma, guías locales y reservas sin sorpresas.
          </p>
          <div className="mt-6 flex items-center gap-3">
            {[Instagram, Twitter, Music2].map((Icon, index) => (
              <span
                key={index}
                className="flex size-9 items-center justify-center rounded-full border border-white/10 text-sand-100/70 transition hover:border-white/30 hover:text-white"
              >
                <Icon className="size-4" aria-hidden />
              </span>
            ))}
          </div>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-300">
            Destinos
          </h4>
          <ul className="mt-5 space-y-3 text-sm text-sand-200/70">
            {destinationLinks.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className="link-underline transition hover:text-white">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-300">Ayuda</h4>
          <ul className="mt-5 space-y-3 text-sm text-sand-200/70">
            {helpLinks.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className="link-underline transition hover:text-white">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-300">
            Contacto
          </h4>
          <ul className="mt-5 space-y-3 text-sm text-sand-200/70">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 size-4 shrink-0 text-gold-300" aria-hidden />
              Av. 16 de Julio 1490, Sopocachi, La Paz
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="size-4 shrink-0 text-gold-300" aria-hidden />
              hola@lionpalace.bo
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="size-4 shrink-0 text-gold-300" aria-hidden />
              +591 2 245 6789
            </li>
          </ul>
          <p className="mt-6 text-xs leading-relaxed text-sand-200/40">
            Atención al viajero de lunes a viernes, 9:00 – 18:00 (hora de Bolivia).
          </p>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-page flex flex-col items-center justify-between gap-3 py-6 text-xs text-sand-200/40 sm:flex-row">
          <p>© {new Date().getFullYear()} Lion Palace · La Paz, Bolivia. Todos los derechos reservados.</p>
          <div className="flex items-center gap-5">
            <span>Aviso legal</span>
            <span>Privacidad</span>
            <span>Cookies</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
