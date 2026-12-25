import { Compass, HeartHandshake, Leaf, MapPin, Sparkles } from 'lucide-react'
import { ButtonLink } from '../components/ui/Button.tsx'

const stats = [
  { value: '12', label: 'Destinos paceños' },
  { value: '3.000+', label: 'Viajeros acompañados' },
  { value: '8', label: 'Formas de viajar' },
  { value: '4,9/5', label: 'Valoración media' },
]

const principles = [
  {
    icon: HeartHandshake,
    title: 'Personas antes que paquetes',
    text: 'Escuchamos cómo quieres viajar y construimos alrededor de eso. Grupos pequeños, ritmo humano y cero prisas.',
  },
  {
    icon: Leaf,
    title: 'Lugares que se cuidan',
    text: 'Trabajamos con alojamientos y guías locales. Elegimos proveedores que respetan su entorno y su cultura.',
  },
  {
    icon: Sparkles,
    title: 'Detalles que importan',
    text: 'Un desayuno con vistas, una recomendación honesta, un traslado resuelto. Los viajes se recuerdan por lo pequeño.',
  },
]

export function AboutPage() {
  return (
    <div>
      <section className="relative isolate overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <img
            src="https://thumb.wikimedia.org/wikipedia/commons/thumb/3/35/La_Paz_desde_el_mirador_Killi-Killi_%284%29.JPG/1920px-La_Paz_desde_el_mirador_Killi-Killi_%284%29.JPG"
            alt="La Paz vista desde el mirador Killi Killi"
            className="size-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-forest-950/75 to-forest-900/65" />
        </div>
        <div className="container-page py-24 text-sand-50 sm:py-32">
          <p className="text-xs font-semibold uppercase tracking-[0.26em] text-gold-300">
            Sobre Silva Industrias
          </p>
          <h1 className="mt-4 max-w-3xl text-4xl leading-tight sm:text-6xl">
            La Paz se recorre despacio, mirando hacia arriba.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-sand-100/75">
            Silva Industrias nació en 2014 de una idea sencilla: los mejores viajes no son los que más sitios
            acumulan, sino los que dejan algo. Desde La Paz diseñamos experiencias por todo el
            departamento, de la mano de guías, cocineras y comunidades que conocen y aman su
            territorio.
          </p>
        </div>
      </section>

      <section className="container-page -mt-10 relative z-10">
        <div className="grid grid-cols-2 gap-3 rounded-3xl border border-sand-200 bg-white p-6 sm:grid-cols-4 sm:p-8">
          {stats.map((stat) => (
            <div key={stat.label} className="text-center">
              <p className="font-display text-3xl font-semibold text-forest-900">{stat.value}</p>
              <p className="mt-1 text-xs text-muted">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-page mt-20 grid gap-12 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-clay-600">
            Nuestra forma de trabajar
          </p>
          <h2 className="mt-3 text-3xl font-semibold text-forest-900 sm:text-4xl">
            Un equipo pequeño, una red enorme de personas buenas
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-muted">
            Somos un equipo pequeño en La Paz y una red de guías de montaña, cocineras, anfitriones
            y artesanos repartidos entre el altiplano, los Yungas y la Amazonía. Todos comparten
            una idea: recibir al viajero como se recibe en casa.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Por eso limitamos los grupos, elegimos alojamientos de gestión familiar y pagamos
            precios justos. No vendemos destinos en serie; acompañamos experiencias concretas en
            el departamento de La Paz.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <ButtonLink to="/destinos">
              <Compass className="size-4" aria-hidden /> Ver destinos
            </ButtonLink>
            <ButtonLink to="/registro" variant="outline">
              Únete a Silva Industrias
            </ButtonLink>
          </div>
        </div>

        <div className="space-y-4">
          {principles.map((principle) => (
            <div
              key={principle.title}
              className="flex gap-4 rounded-2xl border border-sand-200 bg-white p-5"
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-forest-50 text-forest-600">
                <principle.icon className="size-5" aria-hidden />
              </span>
              <div>
                <h3 className="text-base font-semibold text-forest-900">{principle.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">{principle.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="container-page mt-20">
        <div className="rounded-[2rem] border border-sand-200 bg-sand-100/70 p-8 text-center sm:p-12">
          <MapPin className="mx-auto size-7 text-clay-500" aria-hidden />
          <h2 className="mt-4 text-3xl font-semibold text-forest-900">Nos encantará conocerte</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted">
            Escríbenos a <span className="font-semibold text-forest-800">hola@silvaindustrias.bo</span> o
            visítanos en nuestra oficina de Sopocachi, en La Paz. El café de los Yungas siempre
            está listo.
          </p>
        </div>
      </section>
    </div>
  )
}
