import { NavLink, Outlet } from 'react-router-dom'
import { CalendarCheck, LayoutDashboard, MapPinned, UsersRound } from 'lucide-react'
import { cn } from '../../lib/cn.ts'

const tabs = [
  { to: '/admin', label: 'Resumen', icon: LayoutDashboard, end: true },
  { to: '/admin/destinos', label: 'Destinos', icon: MapPinned },
  { to: '/admin/reservas', label: 'Reservas', icon: CalendarCheck },
  { to: '/admin/usuarios', label: 'Usuarios', icon: UsersRound },
]

export function AdminLayout() {
  return (
    <div className="container-page py-10 lg:py-14">
      <div className="flex flex-col gap-2">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-clay-600">
          Administración
        </p>
        <h1 className="text-3xl font-semibold text-forest-900 sm:text-4xl">Panel de Silva Industrias · La Paz</h1>
      </div>

      <nav className="mt-7 flex flex-wrap gap-2" aria-label="Secciones de administración">
        {tabs.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            end={tab.end}
            className={({ isActive }) =>
              cn(
                'inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition',
                isActive
                  ? 'border-forest-700 bg-forest-700 text-white'
                  : 'border-sand-200 bg-white text-forest-700 hover:border-forest-300',
              )
            }
          >
            <tab.icon className="size-4" aria-hidden />
            {tab.label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-8">
        <Outlet />
      </div>
    </div>
  )
}
