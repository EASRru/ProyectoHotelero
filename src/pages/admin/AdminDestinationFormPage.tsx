import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQuery } from '@tanstack/react-query'
import { toast } from 'sonner'
import {
  ArrowLeft,
  ImagePlus,
  Loader2,
  Plus,
  Save,
  Trash2,
  UploadCloud,
} from 'lucide-react'
import type { DestinationInput, PriceUnit } from '@turismo/shared'
import { DEFAULT_CURRENCY } from '@turismo/shared'
import { adminApi, travelApi } from '../../lib/endpoints.ts'
import { errorMessage } from '../../lib/api.ts'
import { Button, ButtonLink } from '../../components/ui/Button.tsx'
import { Spinner } from '../../components/ui/Spinner.tsx'

interface FormState {
  title: string
  slug: string
  description: string
  categoryId: string
  city: string
  country: string
  address: string
  latitude: string
  longitude: string
  priceAmount: string
  priceUnit: PriceUnit
  currency: string
  durationDays: string
  maxGroupSize: string
  dailyCapacity: string
  coverImageUrl: string
  isActive: boolean
  images: string[]
}

const emptyForm: FormState = {
  title: '',
  slug: '',
  description: '',
  categoryId: '',
  city: '',
  country: '',
  address: '',
  latitude: '',
  longitude: '',
  priceAmount: '',
  priceUnit: 'PER_NIGHT',
  currency: DEFAULT_CURRENCY,
  durationDays: '3',
  maxGroupSize: '6',
  dailyCapacity: '12',
  coverImageUrl: '',
  isActive: true,
  images: [],
}

function toNumber(value: string): number | undefined {
  if (value.trim() === '') return undefined
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : undefined
}

export function AdminDestinationFormPage() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const hydrated = useRef(false)
  const [form, setForm] = useState<FormState>(emptyForm)
  const [imageUrl, setImageUrl] = useState('')
  const [uploading, setUploading] = useState<'cover' | 'gallery' | null>(null)
  const coverInput = useRef<HTMLInputElement>(null)
  const galleryInput = useRef<HTMLInputElement>(null)

  const categories = useQuery({ queryKey: ['categories'], queryFn: travelApi.categories })

  const existing = useQuery({
    queryKey: ['admin', 'destination', id],
    queryFn: () => adminApi.destination(id!),
    enabled: isEdit,
  })

  useEffect(() => {
    if (!existing.data || hydrated.current) return
    const destination = existing.data
    hydrated.current = true
    setForm({
      title: destination.title,
      slug: destination.slug,
      description: destination.description,
      categoryId: destination.category.id,
      city: destination.city,
      country: destination.country,
      address: destination.address ?? '',
      latitude: destination.latitude?.toString() ?? '',
      longitude: destination.longitude?.toString() ?? '',
      priceAmount: String(destination.priceAmount),
      priceUnit: destination.priceUnit,
      currency: destination.currency,
      durationDays: String(destination.durationDays),
      maxGroupSize: String(destination.maxGroupSize),
      dailyCapacity: String(destination.dailyCapacity),
      coverImageUrl: destination.coverImageUrl,
      isActive: destination.isActive,
      images: destination.images.map((image) => image.url),
    })
  }, [existing.data])

  const effectiveCategoryId = form.categoryId || categories.data?.[0]?.id || ''

  const save = useMutation({
    mutationFn: async () => {
      const payload: DestinationInput = {
        title: form.title.trim(),
        ...(form.slug.trim() ? { slug: form.slug.trim() } : {}),
        description: form.description.trim(),
        categoryId: effectiveCategoryId,
        city: form.city.trim(),
        country: form.country.trim(),
        address: form.address.trim() || null,
        latitude: toNumber(form.latitude) ?? null,
        longitude: toNumber(form.longitude) ?? null,
        priceAmount: toNumber(form.priceAmount) ?? 0,
        priceUnit: form.priceUnit,
        currency: form.currency.trim().toUpperCase() || DEFAULT_CURRENCY,
        durationDays: toNumber(form.durationDays) ?? 1,
        maxGroupSize: toNumber(form.maxGroupSize) ?? 1,
        dailyCapacity: toNumber(form.dailyCapacity) ?? 1,
        coverImageUrl: form.coverImageUrl.trim(),
        isActive: form.isActive,
        images: form.images
          .map((url) => url.trim())
          .filter(Boolean)
          .map((url) => ({ url, alt: form.title })),
      }
      return isEdit
        ? adminApi.updateDestination(id!, payload)
        : adminApi.createDestination(payload)
    },
    onSuccess: () => {
      toast.success(isEdit ? 'Destino actualizado' : 'Destino creado')
      navigate('/admin/destinos')
    },
    onError: (error) => toast.error(errorMessage(error)),
  })

  async function handleUpload(file: File | undefined, target: 'cover' | 'gallery') {
    if (!file) return
    setUploading(target)
    try {
      const result = await adminApi.upload(file)
      if (target === 'cover') {
        setForm((current) => ({ ...current, coverImageUrl: result.url }))
      } else {
        setForm((current) => ({ ...current, images: [...current.images, result.url] }))
      }
      toast.success('Imagen subida')
    } catch (error) {
      toast.error(errorMessage(error))
    } finally {
      setUploading(null)
    }
  }

  if (isEdit && existing.isPending) return <Spinner />
  if (isEdit && existing.isError) {
    return (
      <div className="rounded-3xl border border-sand-200 bg-white p-8 text-center">
        <p className="text-sm text-red-700">{errorMessage(existing.error)}</p>
        <ButtonLink to="/admin/destinos" variant="outline" className="mt-4">
          Volver a destinos
        </ButtonLink>
      </div>
    )
  }

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  return (
    <div className="max-w-4xl">
      <Link
        to="/admin/destinos"
        className="inline-flex items-center gap-2 text-sm font-semibold text-forest-700 hover:text-forest-900"
      >
        <ArrowLeft className="size-4" aria-hidden /> Volver a destinos
      </Link>

      <div className="mt-4 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-forest-900">
            {isEdit ? 'Editar destino' : 'Nuevo destino'}
          </h2>
          <p className="mt-1 text-sm text-muted">
            Los cambios se publican inmediatamente en el catálogo.
          </p>
        </div>
      </div>

      <form
        className="mt-6 space-y-6"
        onSubmit={(event) => {
          event.preventDefault()
          save.mutate()
        }}
      >
        <section className="rounded-3xl border border-sand-200 bg-white p-6">
          <h3 className="text-lg font-semibold text-forest-900">Información básica</h3>
          <div className="mt-4 grid gap-4">
            <label className="block">
              <span className="label">Título</span>
              <input
                value={form.title}
                onChange={(event) => update('title', event.target.value)}
                required
                minLength={3}
                className="input-base"
                placeholder="Isla del Sol y Copacabana"
              />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="label">Slug (opcional)</span>
                <input
                  value={form.slug}
                  onChange={(event) => update('slug', event.target.value)}
                  className="input-base"
                  placeholder="se genera automáticamente"
                />
              </label>
              <label className="block">
                <span className="label">Categoría</span>
                <select
                  value={effectiveCategoryId}
                  onChange={(event) => update('categoryId', event.target.value)}
                  required
                  className="input-base"
                >
                  <option value="">Selecciona una categoría</option>
                  {categories.data?.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <label className="block">
              <span className="label">Descripción</span>
              <textarea
                value={form.description}
                onChange={(event) => update('description', event.target.value)}
                required
                minLength={20}
                rows={6}
                className="input-base resize-y"
                placeholder="Describe la experiencia, el alojamiento y lo que la hace especial…"
              />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="label">Ciudad</span>
                <input
                  value={form.city}
                  onChange={(event) => update('city', event.target.value)}
                  required
                  className="input-base"
                />
              </label>
              <label className="block">
                <span className="label">País</span>
                <input
                  value={form.country}
                  onChange={(event) => update('country', event.target.value)}
                  required
                  className="input-base"
                />
              </label>
            </div>
            <label className="block">
              <span className="label">Dirección (opcional)</span>
              <input
                value={form.address}
                onChange={(event) => update('address', event.target.value)}
                className="input-base"
              />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="label">Latitud (opcional)</span>
                <input
                  value={form.latitude}
                  onChange={(event) => update('latitude', event.target.value)}
                  type="number"
                  step="any"
                  className="input-base"
                />
              </label>
              <label className="block">
                <span className="label">Longitud (opcional)</span>
                <input
                  value={form.longitude}
                  onChange={(event) => update('longitude', event.target.value)}
                  type="number"
                  step="any"
                  className="input-base"
                />
              </label>
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-sand-200 bg-white p-6">
          <h3 className="text-lg font-semibold text-forest-900">Precio y capacidad</h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <label className="block">
              <span className="label">Precio</span>
              <input
                value={form.priceAmount}
                onChange={(event) => update('priceAmount', event.target.value)}
                type="number"
                min={0}
                step="0.01"
                required
                className="input-base"
              />
            </label>
            <label className="block">
              <span className="label">Unidad</span>
              <select
                value={form.priceUnit}
                onChange={(event) => update('priceUnit', event.target.value as PriceUnit)}
                className="input-base"
              >
                <option value="PER_NIGHT">Por noche</option>
                <option value="PER_TRIP">Por experiencia</option>
              </select>
            </label>
            <label className="block">
              <span className="label">Moneda</span>
              <input
                value={form.currency}
                onChange={(event) => update('currency', event.target.value.toUpperCase())}
                maxLength={3}
                className="input-base"
              />
            </label>
            <label className="block">
              <span className="label">Duración (días)</span>
              <input
                value={form.durationDays}
                onChange={(event) => update('durationDays', event.target.value)}
                type="number"
                min={1}
                required
                className="input-base"
              />
            </label>
            <label className="block">
              <span className="label">Grupo máximo</span>
              <input
                value={form.maxGroupSize}
                onChange={(event) => update('maxGroupSize', event.target.value)}
                type="number"
                min={1}
                required
                className="input-base"
              />
            </label>
            <label className="block">
              <span className="label">Aforo diario</span>
              <input
                value={form.dailyCapacity}
                onChange={(event) => update('dailyCapacity', event.target.value)}
                type="number"
                min={1}
                required
                className="input-base"
              />
            </label>
          </div>
          <label className="mt-4 flex items-center gap-3 rounded-2xl bg-sand-50 px-4 py-3">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(event) => update('isActive', event.target.checked)}
              className="size-4 rounded border-sand-300 text-forest-700 focus:ring-forest-500"
            />
            <span className="text-sm text-forest-800">
              Publicado en el catálogo (desmarca para ocultarlo)
            </span>
          </label>
        </section>

        <section className="rounded-3xl border border-sand-200 bg-white p-6">
          <h3 className="text-lg font-semibold text-forest-900">Imágenes</h3>
          <p className="mt-1 text-xs text-muted">
            Puedes pegar una URL o subir un archivo JPG, PNG, WEBP o AVIF de hasta 5 MB.
          </p>

          <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
            <label className="block">
              <span className="label">Imagen de portada</span>
              <input
                value={form.coverImageUrl}
                onChange={(event) => update('coverImageUrl', event.target.value)}
                required
                className="input-base"
                placeholder="https://… o /uploads/…"
              />
            </label>
            <div>
              <input
                ref={coverInput}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                className="hidden"
                onChange={(event) => void handleUpload(event.target.files?.[0], 'cover')}
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => coverInput.current?.click()}
                loading={uploading === 'cover'}
              >
                <UploadCloud className="size-4" aria-hidden /> Subir portada
              </Button>
            </div>
          </div>

          {form.coverImageUrl ? (
            <img
              src={form.coverImageUrl}
              alt="Portada"
              className="mt-4 h-40 w-full rounded-2xl object-cover"
            />
          ) : null}

          <div className="mt-6 border-t border-sand-100 pt-5">
            <span className="label">Galería</span>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                value={imageUrl}
                onChange={(event) => setImageUrl(event.target.value)}
                className="input-base flex-1"
                placeholder="URL de la imagen de galería"
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  if (!imageUrl.trim()) return
                  update('images', [...form.images, imageUrl.trim()])
                  setImageUrl('')
                }}
              >
                <Plus className="size-4" aria-hidden /> Añadir URL
              </Button>
              <input
                ref={galleryInput}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                className="hidden"
                onChange={(event) => void handleUpload(event.target.files?.[0], 'gallery')}
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => galleryInput.current?.click()}
                loading={uploading === 'gallery'}
              >
                <ImagePlus className="size-4" aria-hidden /> Subir imagen
              </Button>
            </div>

            {form.images.length ? (
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {form.images.map((url, index) => (
                  <div key={`${url}-${index}`} className="group relative overflow-hidden rounded-2xl">
                    <img src={url} alt="" className="aspect-square w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => update('images', form.images.filter((_, i) => i !== index))}
                      className="absolute right-2 top-2 flex size-7 items-center justify-center rounded-full bg-white/90 text-red-700 opacity-0 backdrop-blur transition group-hover:opacity-100"
                      aria-label="Eliminar imagen"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        </section>

        <div className="flex flex-wrap items-center justify-end gap-3">
          <ButtonLink to="/admin/destinos" variant="ghost">
            Cancelar
          </ButtonLink>
          <Button type="submit" loading={save.isPending}>
            {save.isPending ? (
              <Loader2 className="size-4 animate-spin" aria-hidden />
            ) : (
              <Save className="size-4" aria-hidden />
            )}
            {isEdit ? 'Guardar cambios' : 'Crear destino'}
          </Button>
        </div>
      </form>
    </div>
  )
}
