import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { registerSchema } from '@turismo/shared'
import { KeyRound, Mail, UserRound } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '../providers/AuthProvider.tsx'
import { errorMessage } from '../lib/api.ts'
import { Button } from '../components/ui/Button.tsx'
import { AuthShell, FieldError } from '../components/layout/AuthShell.tsx'

const formSchema = registerSchema
  .extend({ confirmPassword: z.string() })
  .refine((values) => values.password === values.confirmPassword, {
    message: 'Las contraseñas no coinciden',
    path: ['confirmPassword'],
  })

type FormValues = z.infer<typeof formSchema>

export function RegisterPage() {
  const { register: registerUser, user } = useAuth()
  const navigate = useNavigate()

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { fullName: '', email: '', password: '', confirmPassword: '' },
  })

  useEffect(() => {
    if (user) navigate('/', { replace: true })
  }, [user, navigate])

  async function onSubmit(values: FormValues) {
    try {
      const current = await registerUser({
        fullName: values.fullName,
        email: values.email,
        password: values.password,
      })
      toast.success(`Tu cuenta está lista, ${current.fullName.split(' ')[0]}`)
      navigate('/destinos')
    } catch (error) {
      toast.error(errorMessage(error))
    }
  }

  return (
    <AuthShell
      title="Crea tu cuenta"
      subtitle="Guarda tus destinos favoritos de La Paz, gestiona reservas y comparte tus viajes."
      image="https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ee/Coroico_nubes_y_monta%C3%B1as.jpg/1920px-Coroico_nubes_y_monta%C3%B1as.jpg"
      quote="No hay tierras extrañas; quien viaja es el extraño."
      author="Robert Louis Stevenson"
      footer={
        <>
          ¿Ya tienes cuenta?{' '}
          <Link to="/login" className="font-semibold text-forest-700 hover:text-forest-900">
            Inicia sesión
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <label className="block">
          <span className="label">Nombre completo</span>
          <div className="relative">
            <UserRound
              className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted"
              aria-hidden
            />
            <input
              type="text"
              autoComplete="name"
              placeholder="María Fernanda Choque"
              className="input-base pl-11"
              {...register('fullName')}
            />
          </div>
          <FieldError message={errors.fullName?.message} />
        </label>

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

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="label">Contraseña</span>
            <div className="relative">
              <KeyRound
                className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted"
                aria-hidden
              />
              <input
                type="password"
                autoComplete="new-password"
                placeholder="Mínimo 10 caracteres"
                className="input-base pl-11"
                {...register('password')}
              />
            </div>
            <FieldError message={errors.password?.message} />
          </label>
          <label className="block">
            <span className="label">Repite la contraseña</span>
            <div className="relative">
              <KeyRound
                className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted"
                aria-hidden
              />
              <input
                type="password"
                autoComplete="new-password"
                placeholder="••••••••••"
                className="input-base pl-11"
                {...register('confirmPassword')}
              />
            </div>
            <FieldError message={errors.confirmPassword?.message} />
          </label>
        </div>

        <p className="rounded-2xl bg-sand-50 px-4 py-3 text-[11px] leading-relaxed text-muted">
          La contraseña debe tener al menos 10 caracteres e incluir mayúscula, minúscula y número.
        </p>

        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
          Crear cuenta
        </Button>
      </form>
    </AuthShell>
  )
}
