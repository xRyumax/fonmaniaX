"use client"

import { useEffect, useMemo, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

const STATUS_OPTIONS = ['PENDIENTE', 'COMPLETADA', 'CANCELADA'] as const

type OrderItem = {
  id: string
  cantidad: number
  precioUnitario: number
  descuento: number
  subtotal: number
  producto: { id: string; nombre: string; marca: string; imagen: string | null }
}

type OrderDetail = {
  id: string
  creadoEn: string
  estado: typeof STATUS_OPTIONS[number]
  metodoPago: string
  esOnline: boolean
  montoTotal: number
  subtotal: number
  cliente: { id: string; nombre: string; email: string; dni: string }
  vendedor: { id: string; nombre: string } | null
  direccionEnvio: { id: string; alias: string; direccion: string; referencia: string | null } | null
  items: OrderItem[]
}

export default function AdminOrderDetailPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const [data, setData] = useState<OrderDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState('')
  const [estado, setEstado] = useState<string>('')
  const [saving, setSaving] = useState(false)

  const currency = useMemo(() => new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }), [])

  const load = async () => {
    if (!params?.id) return
    setLoading(true)
    setErr('')
    try {
      const res = await fetch(`/api/admin/orders/${params.id}`, { cache: 'no-store' })
      if (!res.ok) throw new Error('Error cargando pedido')
      const json = (await res.json()) as OrderDetail
      setData(json)
      setEstado(json.estado)
    } catch (e: any) {
      setErr(e.message || 'Error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params?.id])

  const updateStatus = async () => {
    if (!data) return
    setSaving(true)
    setErr('')
    try {
      const res = await fetch(`/api/admin/orders/${data.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado }),
      })
      if (!res.ok) throw new Error('No se pudo actualizar el estado')
      await load()
    } catch (e: any) {
      setErr(e.message || 'Error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Link href="/admin/orders" className="text-blue-600 hover:underline">← Volver</Link>
          <h1 className="text-2xl font-bold">Pedido {params?.id}</h1>
        </div>
        {data && (
          <div className="flex items-center gap-2">
            <select value={estado} onChange={(e) => setEstado(e.target.value)} className="border rounded-md px-3 py-2">
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <Button onClick={updateStatus} disabled={saving || estado === data.estado}>
              {saving ? 'Guardando...' : 'Actualizar estado'}
            </Button>
          </div>
        )}
      </div>

      {err && <div className="mb-4 text-red-600 text-sm">{err}</div>}

      {loading && <div className="text-gray-500">Cargando...</div>}

      {!loading && data && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="border rounded-lg p-4">
              <h2 className="font-semibold mb-3">Items</h2>
              <div className="space-y-3">
                {data.items.map((it) => (
                  <div key={it.id} className="flex items-center gap-3 border-b pb-3">
                    {it.producto.imagen ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={it.producto.imagen} alt={it.producto.nombre} className="w-14 h-14 object-cover rounded" />
                    ) : (
                      <div className="w-14 h-14 bg-gray-100 rounded" />)
                    }
                    <div className="flex-1">
                      <div className="font-medium">{it.producto.nombre}</div>
                      <div className="text-xs text-gray-500">{it.producto.marca}</div>
                      <div className="text-xs text-gray-500">x{it.cantidad}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm">{currency.format(it.precioUnitario)}</div>
                      {it.descuento > 0 && <div className="text-xs text-green-700">- {currency.format(it.descuento)}</div>}
                      <div className="text-sm font-semibold">{currency.format(it.subtotal)}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="border rounded-lg p-4">
              <h2 className="font-semibold mb-3">Resumen</h2>
              <div className="flex justify-between text-sm mb-1">
                <span>Subtotal</span>
                <span>{currency.format(data.subtotal)}</span>
              </div>
              <div className="flex justify-between text-base font-semibold">
                <span>Total</span>
                <span>{currency.format(data.montoTotal)}</span>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="border rounded-lg p-4">
              <h2 className="font-semibold mb-3">Información</h2>
              <div className="text-sm space-y-1">
                <div><span className="text-gray-500">Fecha:</span> {new Date(data.creadoEn).toLocaleString()}</div>
                <div><span className="text-gray-500">Estado:</span> {data.estado}</div>
                <div><span className="text-gray-500">Método de pago:</span> {data.metodoPago}</div>
                <div><span className="text-gray-500">Origen:</span> {data.esOnline ? 'Online' : 'Tienda'}</div>
              </div>
            </div>

            <div className="border rounded-lg p-4">
              <h2 className="font-semibold mb-3">Cliente</h2>
              <div className="text-sm space-y-1">
                <div className="font-medium">{data.cliente.nombre}</div>
                <div className="text-gray-500">{data.cliente.email}</div>
                <div className="text-gray-500">DNI: {data.cliente.dni}</div>
              </div>
            </div>

            {data.direccionEnvio && (
              <div className="border rounded-lg p-4">
                <h2 className="font-semibold mb-3">Envío</h2>
                <div className="text-sm space-y-1">
                  <div className="font-medium">{data.direccionEnvio.alias}</div>
                  <div className="text-gray-700">{data.direccionEnvio.direccion}</div>
                  {data.direccionEnvio.referencia && (
                    <div className="text-gray-500">Ref: {data.direccionEnvio.referencia}</div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
