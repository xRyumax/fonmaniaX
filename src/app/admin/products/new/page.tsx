"use client"

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { ArrowLeft, Package, Smartphone, Headphones, Save, Loader2, AlertCircle, CheckCircle } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'

const TIPO_OPTIONS = ['CELULAR', 'ACCESORIO'] as const
type ProductType = (typeof TIPO_OPTIONS)[number]

type OptionsResponse = {
  marcas: string[]
  ram: string[]
  almacenamiento: string[]
  bateria: string[]
  camara: string[]
  conectividad: string[]
  sistemas: { ios: string[]; android: string[] }
}

export default function AdminProductNewPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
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
    conectividad: [] as string[],
    // Accesorio specifics
    compatible_con: '',
    color: '',
    material: '',
  })

  const [opts, setOpts] = useState<OptionsResponse | null>(null)
  const [colors, setColors] = useState<string[]>([])
  const [colorInput, setColorInput] = useState('')

  useEffect(() => {
    const loadOpts = async () => {
      try {
        const res = await fetch('/api/admin/meta/options', { cache: 'no-store' })
        const json: OptionsResponse = await res.json()
        setOpts(json)
      } catch {
        setOpts(null)
      }
    }
    loadOpts()
  }, [])

  const osOptions = useMemo(() => {
    if (!opts) return [] as string[]
    if (form.marca.toLowerCase() === 'apple') return opts.sistemas.ios
    return opts.sistemas.android
  }, [form.marca, opts])

  const [inventory, setInventory] = useState<Record<string, { cantidad: string; stockMinimo: string }>>({})

  useEffect(() => {
    const loadStores = async () => {
      try {
        const res = await fetch('/api/admin/stores', { cache: 'no-store' })
        if (!res.ok) throw new Error('No se pudieron cargar las tiendas')
        const json = await res.json()
        setStores(json.items || [])
        const init: Record<string, { cantidad: string; stockMinimo: string }> = {}
        for (const s of json.items || []) init[s.id] = { cantidad: '0', stockMinimo: '5' }
        setInventory(init)
      } catch (e: any) {
        setErr(e.message || 'Error cargando tiendas')
      }
    }
    loadStores()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setErr('')
    try {
      const precio = parseFloat(form.precio)
      if (Number.isNaN(precio) || precio <= 0) throw new Error('El precio debe ser un número positivo.')

      const imagenes = form.imagenes.split(/\n|,/).map((s) => s.trim()).filter(Boolean)
      if (imagenes.length === 0) throw new Error('Debe proporcionar al menos una URL de imagen.')

      const inventario = Object.entries(inventory).map(([tiendaId, vals]) => ({
        tiendaId,
        cantidad: parseInt(vals.cantidad || '0', 10) || 0,
        stockMinimo: parseInt(vals.stockMinimo || '5', 10) || 5,
      }))

      // Validaciones y normalizaciones
      const ramNum = parseInt((form.ram || '').replace(/[^0-9]/g, ''), 10)
      if (!Number.isNaN(ramNum) && ramNum < 4) throw new Error('RAM mínima recomendada: 4GB')
      const storageNum = parseInt((form.almacenamiento || '').replace(/[^0-9]/g, ''), 10)
      if (!Number.isNaN(storageNum) && storageNum < 64) throw new Error('Almacenamiento mínimo recomendado: 64GB')

      // Apple -> asegurar eSIM en conectividad
      let conectividadArr = Array.isArray(form.conectividad) ? [...form.conectividad] : []
      if (form.marca.toLowerCase() === 'apple' && !conectividadArr.includes('eSIM')) {
        conectividadArr.push('eSIM')
      }

      const res = await fetch('/api/admin/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          precio,
          imagenes,
          inventario,
          // enviar conectividad como texto separado por comas para el API actual
          conectividad: conectividadArr.join(', '),
          // colores múltiples como string
          color: colors.join(', '),
        }),
      })

      if (!res.ok) {
        const j = await res.json().catch(() => ({}))
        throw new Error(j?.error || 'Error creando el producto')
      }

      const j = await res.json()
      router.push(`/admin/products/${j.id}/edit`)
    } catch (e: any) {
      setErr(e.message || 'Ocurrió un error inesperado')
    } finally {
      setLoading(false)
    }
  }

  const handleTypeChange = (value: string) => {
    setForm({ ...form, tipo: value as ProductType })
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-2xl p-6 border border-indigo-100">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link href="/admin/products">
              <Button variant="outline" size="icon" className="rounded-xl">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                Nuevo Producto
              </h1>
              <p className="text-gray-600 mt-1">Agrega un nuevo producto al catálogo</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <Link href="/admin/products">
              <Button variant="outline" className="rounded-xl">
                Cancelar
              </Button>
            </Link>
            <Button 
              onClick={handleSubmit} 
              disabled={loading}
              className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 rounded-xl"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Guardando...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Guardar Producto
                </>
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Error Display */}
      {err && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-red-50 border border-red-200 rounded-xl p-4"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-red-500" />
            <p className="text-red-700 font-medium">{err}</p>
          </div>
        </motion.div>
      )}

      <div className="grid gap-4 md:grid-cols-[1fr_250px] lg:grid-cols-3 lg:gap-8">
        <div className="grid auto-rows-max items-start gap-4 lg:col-span-2 lg:gap-8">
          <Card className="border-0 shadow-lg bg-white/90 backdrop-blur-sm">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 shadow-lg">
                  <Package className="w-5 h-5 text-white" />
                </div>
                <div>
                  <CardTitle className="text-xl font-bold text-gray-900">Detalles del Producto</CardTitle>
                  <CardDescription className="text-gray-600">Información básica del producto</CardDescription>
                </div>
              </div>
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
                  <Select value={form.marca} onValueChange={(v) => setForm({ ...form, marca: v, sistema_operativo: '' })}>
                    <SelectTrigger id="marca" aria-label="Seleccionar marca">
                      <SelectValue placeholder="Seleccionar marca" />
                    </SelectTrigger>
                    <SelectContent>
                      {(opts?.marcas || []).map(opt => (
                        <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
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
                <Label>Colores</Label>
                <div className="flex gap-2">
                  <Input
                    placeholder="Añadir color y Enter"
                    value={colorInput}
                    onChange={(e) => setColorInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        const v = colorInput.trim()
                        if (v && !colors.includes(v)) setColors([...colors, v])
                        setColorInput('')
                      }
                    }}
                  />
                  <Button type="button" onClick={() => { const v = colorInput.trim(); if (v && !colors.includes(v)) setColors([...colors, v]); setColorInput('') }}>Añadir</Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {colors.map((c) => (
                    <span key={c} className="inline-flex items-center gap-2 bg-gray-100 rounded px-2 py-1 text-sm">
                      {c}
                      <button type="button" className="text-gray-500 hover:text-gray-700" onClick={() => setColors(colors.filter(x => x !== c))}>×</button>
                    </span>
                  ))}
                </div>
              </div>
              <div className="grid gap-3">
                <Label htmlFor="imagenes">Imágenes</Label>
                <Textarea id="imagenes" placeholder="Una URL por línea" value={form.imagenes} onChange={(e) => setForm({ ...form, imagenes: e.target.value })} required />
              </div>
            </CardContent>
          </Card>
          
          {form.tipo === 'CELULAR' && (
            <Card className="border-0 shadow-lg bg-white/90 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-600 shadow-lg">
                    <Smartphone className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-xl font-bold text-gray-900">Especificaciones de Celular</CardTitle>
                    <CardDescription className="text-gray-600">Características técnicas del dispositivo</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-4">
                <div className="grid gap-3">
                  <Label htmlFor="sistema_operativo">Sistema Operativo</Label>
                  <Select value={form.sistema_operativo} onValueChange={(v) => setForm({ ...form, sistema_operativo: v })}>
                    <SelectTrigger id="sistema_operativo" aria-label="Seleccionar sistema operativo">
                      <SelectValue placeholder="Seleccionar SO" />
                    </SelectTrigger>
                    <SelectContent>
                      {osOptions.map(opt => <SelectItem key={opt} value={opt}>{opt}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-3">
                  <Label htmlFor="ram">RAM</Label>
                  <Select value={form.ram} onValueChange={(v) => setForm({ ...form, ram: v })}>
                    <SelectTrigger id="ram" aria-label="Seleccionar RAM">
                      <SelectValue placeholder="Seleccionar RAM" />
                    </SelectTrigger>
                    <SelectContent>
                      {(opts?.ram || []).map(opt => <SelectItem key={opt} value={opt}>{opt}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-3">
                  <Label htmlFor="almacenamiento">Almacenamiento</Label>
                  <Select value={form.almacenamiento} onValueChange={(v) => setForm({ ...form, almacenamiento: v })}>
                    <SelectTrigger id="almacenamiento" aria-label="Seleccionar almacenamiento">
                      <SelectValue placeholder="Seleccionar almacenamiento" />
                    </SelectTrigger>
                    <SelectContent>
                      {(opts?.almacenamiento || []).map(opt => <SelectItem key={opt} value={opt}>{opt}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-3">
                  <Label htmlFor="bateria">Batería</Label>
                  <Select value={form.bateria} onValueChange={(v) => setForm({ ...form, bateria: v })}>
                    <SelectTrigger id="bateria" aria-label="Seleccionar batería">
                      <SelectValue placeholder="Seleccionar batería" />
                    </SelectTrigger>
                    <SelectContent>
                      {(opts?.bateria || []).map(opt => <SelectItem key={opt} value={opt}>{opt}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-3">
                  <Label htmlFor="camara">Cámara</Label>
                  <Select value={form.camara} onValueChange={(v) => setForm({ ...form, camara: v })}>
                    <SelectTrigger id="camara" aria-label="Seleccionar cámara">
                      <SelectValue placeholder="Seleccionar cámara" />
                    </SelectTrigger>
                    <SelectContent>
                      {(opts?.camara || []).map(opt => <SelectItem key={opt} value={opt}>{opt}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-3">
                  <Label>Conectividad</Label>
                  <div className="flex flex-wrap gap-2">
                    {(opts?.conectividad || []).map((opt) => {
                      const checked = form.conectividad.includes(opt as string)
                      return (
                        <label key={opt} className="inline-flex items-center gap-2 border rounded px-2 py-1 text-sm">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => {
                              const next = checked
                                ? form.conectividad.filter((x) => x !== opt)
                                : [...form.conectividad, opt as string]
                              setForm({ ...form, conectividad: next })
                            }}
                          />
                          <span>{opt}</span>
                        </label>
                      )
                    })}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {form.tipo === 'ACCESORIO' && (
             <Card className="border-0 shadow-lg bg-white/90 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-gradient-to-r from-purple-500 to-pink-600 shadow-lg">
                    <Headphones className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-xl font-bold text-gray-900">Especificaciones de Accesorio</CardTitle>
                    <CardDescription className="text-gray-600">Detalles del accesorio</CardDescription>
                  </div>
                </div>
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
        </div>

        <div className="grid auto-rows-max items-start gap-4 lg:gap-8">
          <Card className="border-0 shadow-lg bg-white/90 backdrop-blur-sm">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 shadow-lg">
                  <Package className="w-5 h-5 text-white" />
                </div>
                <div>
                  <CardTitle className="text-xl font-bold text-gray-900">Inventario por Tienda</CardTitle>
                  <CardDescription className="text-gray-600">Configura el stock inicial para cada tienda</CardDescription>
                </div>
              </div>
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
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setInventory({ ...inventory, [s.id]: { ...(inventory[s.id] || { stockMinimo: '5' }), cantidad: e.target.value } })}
                  />
                  <Input
                    type="number"
                    aria-label="Stock mínimo"
                    placeholder="Mín."
                    value={inventory[s.id]?.stockMinimo || ''}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setInventory({ ...inventory, [s.id]: { ...(inventory[s.id] || { cantidad: '0' }), stockMinimo: e.target.value } })}
                  />
                </div>
              )) : <p className="text-sm text-muted-foreground">No hay tiendas disponibles.</p>}
            </CardContent>
          </Card>
        </div>
      </div>
       <div className="flex items-center justify-center gap-2 md:hidden mt-6">
          <Link href="/admin/products">
            <Button variant="outline" size="sm" className="rounded-xl">Cancelar</Button>
          </Link>
          <Button 
            onClick={handleSubmit} 
            size="sm" 
            disabled={loading}
            className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 rounded-xl"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Guardando...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                Guardar
              </>
            )}
          </Button>
      </div>
    </motion.div>
  )
}
