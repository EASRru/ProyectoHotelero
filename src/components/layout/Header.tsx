import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import {
  CalendarDays,
  ChevronDown,
  Crown,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
} from 'lucide-react'
import { useAuth } from '../../providers/AuthProvider.tsx'
import { initials } from '../../lib/format.ts'
import { cn } from '../../lib/cn.ts'
import { ButtonLink } from '../ui/Button.tsx'

const navLinks: Array<{ to: string; label: string; end?: boolean }> = [
  { to: '/', label: 'Inicio', end: true },
  { to: '/destinos', label: 'Paquetes' },
  { to: '/nosotros', label: 'Nosotros' },
]

export function Header() {
  const { user, logout } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const navigate = useNavigate()

  async function handleLogout() {
    await logout()
    navigate('/')
  }

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'relative text-sm font-medium transition-colors',
      isActive ? 'text-forest-900' : 'text-forest-700/70 hover:text-forest-900',
    )

  const privateLinks: Array<{ to: string; label: string }> = user
    ? [{ to: '/mis-reservas', label: 'Mis reservas' }]
    : []
  const adminLink: Array<{ to: string; label: string }> =
    user?.role === 'ADMIN' ? [{ to: '/admin', label: 'Panel' }] : []
  const links: Array<{ to: string; label: string; end?: boolean }> = [
    ...navLinks.slice(0, 2),
    ...privateLinks,
    ...adminLink,
    navLinks[2],
  ]

  return (
    <header className="sticky top-0 z-50 border-b border-gold-400/30 bg-sand-50/90 backdrop-blur-xl">
      <div className="container-page flex h-[74px] items-center justify-between gap-4">
        <Link to="/" className="group flex items-center gap-3" aria-label="Lion Palace, inicio">
          <span className="flex size-10 items-center justify-center rounded-2xl bg-forest-900 text-gold-300 shadow-[0_10px_24px_-14px_rgba(18,27,48,0.9)] transition group-hover:bg-forest-800">
            <Crown className="size-5" aria-hidden />
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-display text-2xl font-semibold tracking-tight text-forest-900">
              Lion Palace
            </span>
            <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.28em] text-clay-600">
              La Paz · Bolivia
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-8 lg:flex" aria-label="Principal">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end ?? false} className={linkClass}>
              {({ isActive }) => (
                <span className="relative py-1">
                  {link.label}
                  {isActive ? (
                    <motion.span
                      layoutId="nav-underline"
                      className="absolute -bottom-1 left-0 h-0.5 w-full rounded-full bg-gold-500"
                    />
                  ) : null}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          {user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((open) => !open)}
                className="flex items-center gap-2 rounded-full border border-sand-200 bg-white/80 py-1.5 pl-1.5 pr-3 text-sm font-semibold text-forest-800 transition hover:border-gold-400"
                aria-expanded={menuOpen}
                aria-haspopup="menu"
              >
                <span className="flex size-8 items-center justify-center rounded-full bg-forest-900 text-[11px] font-bold text-gold-300">
                  {initials(user.fullName)}
                </span>
                <span className="max-w-28 truncate">{user.fullName.split(' ')[0]}</span>
                <ChevronDown
                  className={cn('size-4 text-muted transition', menuOpen && 'rotate-180')}
                />
              </button>

              <AnimatePresence>
                {menuOpen ? (
                  <>
                    <button
                      type="button"
                      className="fixed inset-0 z-40 cursor-default"
                      onClick={() => setMenuOpen(false)}
                      aria-label="Cerrar menú"
                      tabIndex={-1}
                    />
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.98 }}
                      transition={{ duration: 0.16 }}
                      className="absolute right-0 z-50 mt-2 w-60 overflow-hidden rounded-2xl border border-sand-200 bg-white p-2 shadow-[var(--shadow-card)]"
                      role="menu"
                    >
                      <div className="border-b border-sand-100 px-3 py-2.5">
                        <p className="truncate text-sm font-semibold text-forest-900">{user.fullName}</p>
                        <p className="truncate text-xs text-muted">{user.email}</p>
                      </div>
                      <Link
                        to="/mis-reservas"
                        onClick={() => setMenuOpen(false)}
                        className="mt-1 flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-forest-800 transition hover:bg-forest-50"
                        role="menuitem"
                      >
                        <CalendarDays className="size-4" /> Mis reservas
                      </Link>
                      {user.role === 'ADMIN' ? (
                        <Link
                          to="/admin"
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-forest-800 transition hover:bg-forest-50"
                          role="menuitem"
                        >
                          <LayoutDashboard className="size-4" /> Panel de administración
                        </Link>
                      ) : null}
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm text-red-700 transition hover:bg-red-50"
                        role="menuitem"
                      >
                        <LogOut className="size-4" /> Cerrar sesión
                      </button>
                    </motion.div>
                  </>
                ) : null}
              </AnimatePresence>
            </div>
          ) : (
            <>
              <Link
                to="/login"
                className="text-sm font-semibold text-forest-800 transition hover:text-forest-950"
              >
                Iniciar sesión
              </Link>
              <ButtonLink to="/registro" size="md">
                Crear cuenta
              </ButtonLink>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((open) => !open)}
          className="flex size-10 items-center justify-center rounded-full border border-sand-200 bg-white text-forest-800 lg:hidden"
          aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-sand-200 bg-sand-50 lg:hidden"
          >
            <nav className="container-page flex flex-col gap-1 py-4" aria-label="Móvil">
              {links.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end ?? false}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'rounded-xl px-3 py-2.5 text-sm font-semibold',
                      isActive ? 'bg-forest-900 text-gold-300' : 'text-forest-800 hover:bg-forest-50',
                    )
                  }
                >
                  {link.label}
                </NavLink>
              ))}
              <div className="mt-3 border-t border-sand-200 pt-4">
                {user ? (
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-3 px-3 pb-2">
                      <span className="flex size-9 items-center justify-center rounded-full bg-forest-900 text-xs font-bold text-gold-300">
                        {initials(user.fullName)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-forest-900">{user.fullName}</p>
                        <p className="truncate text-xs text-muted">{user.email}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-red-700 hover:bg-red-50"
                    >
                      <LogOut className="size-4" /> Cerrar sesión
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2 px-1">
                    <ButtonLink
                      to="/login"
                      variant="outline"
                      className="w-full"
                      onClick={() => setMobileOpen(false)}
                    >
                      Iniciar sesión
                    </ButtonLink>
                    <ButtonLink
                      to="/registro"
                      className="w-full"
                      onClick={() => setMobileOpen(false)}
                    >
                      Crear cuenta
                    </ButtonLink>
                  </div>
                )}
              </div>
            </nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  )
}
