import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { ShieldCheck, UserCheck, UserX, UsersRound } from 'lucide-react'
import type { AdminUser, Role } from '@turismo/shared'
import { adminApi } from '../../lib/endpoints.ts'
import { errorMessage } from '../../lib/api.ts'
import { formatDate, initials } from '../../lib/format.ts'
import { EmptyState } from '../../components/ui/EmptyState.tsx'
import { Spinner } from '../../components/ui/Spinner.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { useAuth } from '../../providers/AuthProvider.tsx'
import { cn } from '../../lib/cn.ts'

export function AdminUsersPage() {
  const queryClient = useQueryClient()
  const { user: currentUser } = useAuth()

  const users = useQuery({ queryKey: ['admin', 'users'], queryFn: adminApi.users })

  const updateRole = useMutation({
    mutationFn: ({ id, role }: { id: string; role: Role }) => adminApi.updateUserRole(id, role),
    onSuccess: async (updated) => {
      toast.success(`${updated.fullName} ahora es ${updated.role === 'ADMIN' ? 'administrador' : 'viajero'}`)
      await queryClient.invalidateQueries({ queryKey: ['admin', 'users'] })
    },
    onError: (error) => toast.error(errorMessage(error)),
  })

  const updateStatus = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      adminApi.updateUserStatus(id, isActive),
    onSuccess: async (updated) => {
      toast.success(updated.isActive ? 'Cuenta activada' : 'Cuenta desactivada')
      await queryClient.invalidateQueries({ queryKey: ['admin', 'users'] })
    },
    onError: (error) => toast.error(errorMessage(error)),
  })

  return (
    <div>
      <div>
        <h2 className="text-2xl font-semibold text-forest-900">Usuarios</h2>
        <p className="mt-1 text-sm text-muted">
          Gestiona roles y accesos. Debe existir siempre al menos un administrador activo.
        </p>
      </div>

      <div className="mt-6 overflow-hidden rounded-3xl border border-sand-200 bg-white">
        {users.isPending ? (
          <Spinner />
        ) : users.isError ? (
          <div className="p-6">
            <EmptyState
              icon={UsersRound}
              title="No se pudieron cargar los usuarios"
              description={errorMessage(users.error)}
              action={<Button onClick={() => users.refetch()}>Reintentar</Button>}
            />
          </div>
        ) : users.data?.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[48rem] text-left text-sm">
              <thead className="border-b border-sand-200 bg-sand-50 text-[11px] uppercase tracking-[0.14em] text-muted">
                <tr>
                  <th className="px-5 py-3 font-semibold">Usuario</th>
                  <th className="px-5 py-3 font-semibold">Alta</th>
                  <th className="px-5 py-3 font-semibold">Reservas</th>
                  <th className="px-5 py-3 font-semibold">Rol</th>
                  <th className="px-5 py-3 text-right font-semibold">Acceso</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand-100">
                {users.data.map((user) => (
                  <UserRow
                    key={user.id}
                    user={user}
                    isCurrent={user.id === currentUser?.id}
                    busyRole={updateRole.isPending && updateRole.variables?.id === user.id}
                    busyStatus={updateStatus.isPending && updateStatus.variables?.id === user.id}
                    onRoleChange={(role) => updateRole.mutate({ id: user.id, role })}
                    onToggleStatus={() =>
                      updateStatus.mutate({ id: user.id, isActive: !user.isActive })
                    }
                  />
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-6">
            <EmptyState icon={UsersRound} title="Todavía no hay usuarios registrados" />
          </div>
        )}
      </div>
    </div>
  )
}

function UserRow({
  user,
  isCurrent,
  busyRole,
  busyStatus,
  onRoleChange,
  onToggleStatus,
}: {
  user: AdminUser
  isCurrent: boolean
  busyRole: boolean
  busyStatus: boolean
  onRoleChange: (role: Role) => void
  onToggleStatus: () => void
}) {
  return (
    <tr className="align-middle">
      <td className="px-5 py-3">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-full bg-forest-100 text-xs font-bold text-forest-700">
            {initials(user.fullName)}
          </span>
          <div className="min-w-0">
            <p className="truncate font-semibold text-forest-900">
              {user.fullName}
              {isCurrent ? <span className="ml-2 text-[11px] text-muted">(tú)</span> : null}
            </p>
            <p className="truncate text-xs text-muted">{user.email}</p>
          </div>
        </div>
      </td>
      <td className="px-5 py-3 text-xs text-muted">{formatDate(user.createdAt.slice(0, 10))}</td>
      <td className="px-5 py-3 text-forest-800">{user.bookingsCount}</td>
      <td className="px-5 py-3">
        <select
          value={user.role}
          disabled={busyRole || isCurrent}
          onChange={(event) => onRoleChange(event.target.value as Role)}
          className={cn(
            'rounded-full border px-3 py-1.5 text-xs font-semibold disabled:opacity-60',
            user.role === 'ADMIN'
              ? 'border-forest-200 bg-forest-50 text-forest-700'
              : 'border-sand-200 bg-white text-forest-700',
          )}
          aria-label={`Rol de ${user.fullName}`}
        >
          <option value="USER">Viajero</option>
          <option value="ADMIN">Administrador</option>
        </select>
      </td>
      <td className="px-5 py-3">
        <div className="flex items-center justify-end gap-2">
          <span
            className={cn(
              'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold',
              user.isActive ? 'bg-forest-50 text-forest-700' : 'bg-sand-100 text-muted',
            )}
          >
            {user.isActive ? (
              <UserCheck className="size-3" aria-hidden />
            ) : (
              <UserX className="size-3" aria-hidden />
            )}
            {user.isActive ? 'Activa' : 'Inactiva'}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={busyStatus || isCurrent}
            onClick={onToggleStatus}
            title={user.isActive ? 'Desactivar cuenta' : 'Activar cuenta'}
          >
            <ShieldCheck className="size-3.5" aria-hidden />
            {user.isActive ? 'Desactivar' : 'Activar'}
          </Button>
        </div>
      </td>
    </tr>
  )
}
