import { useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import type { LoginInput } from '@turismo/shared'
import { loginSchema } from '@turismo/shared'
import { KeyRound, Mail } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '../providers/AuthProvider.tsx'
import { errorMessage } from '../lib/api.ts'
import { Button } from '../components/ui/Button.tsx'
import { AuthShell, FieldError } from '../components/layout/AuthShell.tsx'

const demoAccounts = [
  { label: 'Viajero', email: 'viajero@silvaindustrias.app', password: 'Viajero123!' },
  { label: 'Admin', email: 'admin@silvaindustrias.app', password: 'Admin12345!' },
]

export function LoginPage() {
  const { login, user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/'

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  useEffect(() => {
    if (user) navigate(from, { replace: true })
  }, [user, from, navigate])

  async function onSubmit(values: LoginInput) {
    try {
      const current = await login(values)
      toast.success(`Bienvenido de nuevo, ${current.fullName.split(' ')[0]}`)
      navigate(from, { replace: true })
    } catch (error) {
      toast.error(errorMessage(error))
    }
  }

  return (
    <AuthShell
      title="Inicia sesión"
      subtitle="Tu próxima experiencia en La Paz está a un paso. Accede para gestionar tus reservas."
      image="https://thumb.wikimedia.org/wikipedia/commons/thumb/3/31/Mirador_Killi_Killi%2C_La_Paz.jpg/1920px-Mirador_Killi_Killi%2C_La_Paz.jpg"
      quote="El que no conoce La Paz, no conoce Bolivia."
      author="Dicho popular boliviano"
      footer={
        <>
          ¿Aún no tienes cuenta?{' '}
          <Link to="/registro" className="font-semibold text-forest-700 hover:text-forest-900">
            Créala gratis
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <label className="block">
          <span className="label">Correo electrónico</span>
          <div className="relative">
            <Mail
              className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted"
              aria-hidden
            />
            <input
              type="email"
              autoComplete="email"
              placeholder="tu@correo.bo"
              className="input-base pl-11"
              {...register('email')}
            />
          </div>
          <FieldError message={errors.email?.message} />
        </label>

        <label className="block">
          <span className="label">Contraseña</span>
          <div className="relative">
            <KeyRound
              className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted"
              aria-hidden
            />
            <input
              type="password"
              autoComplete="current-password"
              placeholder="••••••••••"
              className="input-base pl-11"
              {...register('password')}
            />
          </div>
          <FieldError message={errors.password?.message} />
        </label>

        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
          Entrar
        </Button>
      </form>

      <div className="mt-6 rounded-2xl border border-sand-200 bg-sand-50 p-4">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
          Cuentas de demostración
        </p>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {demoAccounts.map((account) => (
            <button
              key={account.email}
              type="button"
              onClick={() => {
                setValue('email', account.email, { shouldValidate: true })
                setValue('password', account.password, { shouldValidate: true })
              }}
              className="rounded-full border border-sand-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-forest-700 transition hover:border-forest-300"
            >
              Rellenar {account.label}
            </button>
          ))}
        </div>
        <p className="mt-2 text-[11px] text-muted">
          Admin: admin@silvaindustrias.app / Admin12345! · Viajero: viajero@silvaindustrias.app / Viajero123!
        </p>
      </div>
    </AuthShell>
  )
}
