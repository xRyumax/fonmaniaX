"use client"

import { useEffect, useState} from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { ArrowLeft, Trash2 } from 'lucide-react'

import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'

const TIPO_OPTIONS = ['CELULAR', 'ACCESORIO'] as const
type ProductType = (typeof TIPO_OPTIONS)[number]

//no se debe usar este pageprops en AdminProductEditPage mejor usar useParams
interface PageProps {
  params: { id: string }
}

export default function AdminProductEditPage() {
  const { id } = useParams<{id:string}>()
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [err, setErr] = useState('')
  const [stores, setStores] = useState<Array<{ id: string; nombre: string }>>([])

  const [form, setForm] = useState({
    codigoModelo: '',
    nombre: '',
    marca: '',
    precio: '',
    tipo: 'CELULAR' as ProductType,
    descripcion: '',
    imagenes: '',
    // Celular specifics
    sistema_operativo: '',
    ram: '',
    almacenamiento: '',
    bateria: '',
    camara: '',
    conectividad: '',
    // Accesorio specifics
    compatible_con: '',
    color: '',
    material: '',
  })

  const [inventory, setInventory] = useState<Record<string, { cantidad: number; stockMinimo: number }>>({})

  useEffect(() => {
    const loadData = async () => {
      setLoading(true)
      setErr('')
      try {
        const [productRes, storesRes, invRes] = await Promise.all([
          fetch(`/api/admin/products/${id}`),
          fetch('/api/admin/stores'),
          fetch(`/api/admin/products/${id}/inventory`),
        ])

        if (!productRes.ok) throw new Error('No se pudo cargar el producto.')
        if (!storesRes.ok) throw new Error('No se pudieron cargar las tiendas.')
        if (!invRes.ok && invRes.status !== 404) throw new Error('No se pudo cargar el inventario.')

        const product = await productRes.json()
        const storesData = await storesRes.json()
        const invData = invRes.ok ? await invRes.json() : { items: [] }
        setStores(storesData.items || [])

        setForm({
          ...product,
          precio: product.precio.toString(),
          imagenes: (product.imagenes || []).join('\n'),
        })

        const inv: Record<string, { cantidad: number; stockMinimo: number }> = {}
        const invMap: Record<string, { cantidad: number; stockMinimo: number }> = {}
        for (const it of invData.items || []) invMap[it.tiendaId] = { cantidad: it.cantidad, stockMinimo: it.stockMinimo }
        for (const s of storesData.items || []) {
          inv[s.id] = {
            cantidad: invMap[s.id]?.cantidad ?? 0,
            stockMinimo: invMap[s.id]?.stockMinimo ?? 5,
          }
        }
        setInventory(inv)

      } catch (e: any) {
        setErr(e.message || 'Error cargando datos')
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [id])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setErr('')
    try {
      const precio = parseFloat(form.precio)
      if (Number.isNaN(precio) || precio <= 0) throw new Error('El precio debe ser un número positivo.')

      const imagenes = form.imagenes.split(/\n|,/).map((s) => s.trim()).filter(Boolean)
      if (imagenes.length === 0) throw new Error('Debe proporcionar al menos una URL de imagen.')

      const inventario = Object.entries(inventory).map(([tiendaId, vals]) => ({
        tiendaId,
        cantidad: vals.cantidad || 0,
        stockMinimo: vals.stockMinimo || 5,
      }))

      const res = await fetch(`/api/admin/products/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, precio, imagenes, inventario }),
      })

      if (!res.ok) {
        const j = await res.json().catch(() => ({}))
        throw new Error(j?.error || 'Error actualizando el producto')
      }
      // Optionally show a success toast here
      router.refresh()

    } catch (e: any) {
      setErr(e.message || 'Ocurrió un error inesperado')
    } finally {
      setSaving(false)
    }
  }
  
  const handleDelete = async () => {
    setSaving(true)
    setErr('')
    try {
      const res = await fetch(`/api/admin/products/${id}`, { method: 'DELETE' })
      if (!res.ok) {
         const j = await res.json().catch(() => ({}))
        throw new Error(j?.error || 'Error eliminando el producto')
      }
      router.push('/admin/products')
    } catch (e: any) {
      setErr(e.message || 'Ocurrió un error')
    } finally {
      setSaving(false)
    }
  }

  const handleTypeChange = (value: string) => {
    setForm({ ...form, tipo: value as ProductType })
  }
  
  if (loading) return <div>Cargando...</div>

  return (
    <form onSubmit={handleSubmit}>
      <div className="flex items-center gap-4 mb-4">
        <Link href="/admin/products">
          <Button variant="outline" size="icon" className="h-7 w-7">
            <ArrowLeft className="h-4 w-4" />
            <span className="sr-only">Volver</span>
          </Button>
        </Link>
        <h1 className="flex-1 shrink-0 whitespace-nowrap text-xl font-semibold tracking-tight sm:grow-0">
          Editar Producto
        </h1>
        <div className="hidden items-center gap-2 md:ml-auto md:flex">
          <Link href="/admin/products">
            <Button variant="outline" size="sm">Cancelar</Button>
          </Link>
          <Button size="sm" type="submit" disabled={saving}>{saving ? 'Guardando...' : 'Guardar Cambios'}</Button>
        </div>
      </div>

      {err && <div className="mb-4 text-sm font-medium text-destructive">{err}</div>}

      <div className="grid gap-4 md:grid-cols-[1fr_250px] lg:grid-cols-3 lg:gap-8">
        <div className="grid auto-rows-max items-start gap-4 lg:col-span-2 lg:gap-8">
          <Card>
            <CardHeader>
              <CardTitle>Detalles del Producto</CardTitle>
              <CardDescription>Información básica del producto.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3">
                <Label htmlFor="nombre">Nombre</Label>
                <Input id="nombre" type="text" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-3">
                  <Label htmlFor="codigoModelo">Código/Modelo</Label>
                  <Input id="codigoModelo" type="text" value={form.codigoModelo} onChange={(e) => setForm({ ...form, codigoModelo: e.target.value })} required />
                </div>
                <div className="grid gap-3">
                  <Label htmlFor="marca">Marca</Label>
                  <Input id="marca" type="text" value={form.marca} onChange={(e) => setForm({ ...form, marca: e.target.value })} required />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                 <div className="grid gap-3">
                  <Label htmlFor="precio">Precio</Label>
                  <Input id="precio" type="number" step="0.01" value={form.precio} onChange={(e) => setForm({ ...form, precio: e.target.value })} required />
                </div>
                <div className="grid gap-3">
                  <Label htmlFor="tipo">Tipo de Producto</Label>
                  <Select value={form.tipo} onValueChange={handleTypeChange}>
                    <SelectTrigger id="tipo" aria-label="Seleccionar tipo">
                      <SelectValue placeholder="Seleccionar tipo" />
                    </SelectTrigger>
                    <SelectContent>
                      {TIPO_OPTIONS.map(opt => <SelectItem key={opt} value={opt}>{opt}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid gap-3">
                <Label htmlFor="descripcion">Descripción</Label>
                <Textarea id="descripcion" value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} />
              </div>
              <div className="grid gap-3">
                <Label htmlFor="imagenes">Imágenes</Label>
                <Textarea id="imagenes" placeholder="Una URL por línea" value={form.imagenes} onChange={(e) => setForm({ ...form, imagenes: e.target.value })} required />
              </div>
            </CardContent>
          </Card>
          
          {form.tipo === 'CELULAR' && (
            <Card>
              <CardHeader>
                <CardTitle>Especificaciones de Celular</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-4">
                 <div className="grid gap-3">
                  <Label htmlFor="sistema_operativo">Sistema Operativo</Label>
                  <Input id="sistema_operativo" type="text" value={form.sistema_operativo} onChange={(e) => setForm({ ...form, sistema_operativo: e.target.value })} />
                </div>
                <div className="grid gap-3">
                  <Label htmlFor="ram">RAM</Label>
                  <Input id="ram" type="text" value={form.ram} onChange={(e) => setForm({ ...form, ram: e.target.value })} />
                </div>
                <div className="grid gap-3">
                  <Label htmlFor="almacenamiento">Almacenamiento</Label>
                  <Input id="almacenamiento" type="text" value={form.almacenamiento} onChange={(e) => setForm({ ...form, almacenamiento: e.target.value })} />
                </div>
                <div className="grid gap-3">
                  <Label htmlFor="bateria">Batería</Label>
                  <Input id="bateria" type="text" value={form.bateria} onChange={(e) => setForm({ ...form, bateria: e.target.value })} />
                </div>
                <div className="grid gap-3">
                  <Label htmlFor="camara">Cámara</Label>
                  <Input id="camara" type="text" value={form.camara} onChange={(e) => setForm({ ...form, camara: e.target.value })} />
                </div>
                <div className="grid gap-3">
                  <Label htmlFor="conectividad">Conectividad</Label>
                  <Input id="conectividad" type="text" value={form.conectividad} onChange={(e) => setForm({ ...form, conectividad: e.target.value })} />
                </div>
              </CardContent>
            </Card>
          )}

          {form.tipo === 'ACCESORIO' && (
             <Card>
              <CardHeader>
                <CardTitle>Especificaciones de Accesorio</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-4">
                <div className="grid gap-3">
                  <Label htmlFor="compatible_con">Compatible Con</Label>
                  <Input id="compatible_con" type="text" value={form.compatible_con} onChange={(e) => setForm({ ...form, compatible_con: e.target.value })} />
                </div>
                <div className="grid gap-3">
                  <Label htmlFor="color">Color</Label>
                  <Input id="color" type="text" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} />
                </div>
                <div className="grid gap-3">
                  <Label htmlFor="material">Material</Label>
                  <Input id="material" type="text" value={form.material} onChange={(e) => setForm({ ...form, material: e.target.value })} />
                </div>
              </CardContent>
            </Card>
          )}
           <Card className="border-destructive">
            <CardHeader>
              <CardTitle>Zona de Peligro</CardTitle>
              <CardDescription>La eliminación del producto es permanente.</CardDescription>
            </CardHeader>
            <CardContent>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" className="w-full">
                    <Trash2 className="mr-2 h-4 w-4" />
                    Eliminar Producto
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Esta acción no se puede deshacer. Esto eliminará permanentemente el producto y todo su inventario asociado.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDelete} disabled={saving}>Confirmar</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </CardContent>
          </Card>
        </div>

        <div className="grid auto-rows-max items-start gap-4 lg:gap-8">
          <Card>
            <CardHeader>
              <CardTitle>Inventario</CardTitle>
              <CardDescription>Stock para cada tienda.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {stores.length > 0 ? stores.map((s) => (
                <div key={s.id} className="grid grid-cols-3 items-center gap-2">
                  <Label htmlFor={`stock-${s.id}`} className="col-span-3">{s.nombre}</Label>
                  <Input
                    id={`stock-${s.id}`}
                    type="number"
                    placeholder="Cantidad"
                    className="col-span-2"
                    value={inventory[s.id]?.cantidad || ''}
                    onChange={(e) => setInventory({ ...inventory, [s.id]: { ...(inventory[s.id] || { stockMinimo: 5 }), cantidad: parseInt(e.target.value) || 0 } })}
                  />
                  <Input
                    type="number"
                    aria-label="Stock mínimo"
                    placeholder="Mín."
                    value={inventory[s.id]?.stockMinimo || ''}
                    onChange={(e) => setInventory({ ...inventory, [s.id]: { ...(inventory[s.id] || { cantidad: 0 }), stockMinimo: parseInt(e.target.value) || 0 } })}
                  />
                </div>
              )) : <p className="text-sm text-muted-foreground">No hay tiendas disponibles.</p>}
            </CardContent>
          </Card>
        </div>
      </div>
      <div className="flex items-center justify-center gap-2 md:hidden mt-6">
        <Button variant="outline" size="sm" asChild>
          <Link href="/admin/products">Cancelar</Link>
        </Button>
        <Button size="sm" type="submit" disabled={saving}>
          {saving ? 'Guardando...' : 'Guardar Cambios'}
        </Button>
      </div>
    </form>
  )
}
