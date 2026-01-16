"use client"

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { Button } from '@/components/ui/button'

type Item = {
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
  estado: 'PENDIENTE' | 'COMPLETADA' | 'CANCELADA'
  metodoPago: string
  montoTotal: number
  esOnline: boolean
  tienda: { id: string; nombre: string }
  direccionEnvio: { id: string; alias: string | null; direccion: string; referencia: string | null } | null
  items: Item[]
}

export default function AccountOrderDetailPage() {
  const params = useParams<{ id: string }>()
  const [data, setData] = useState<OrderDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState('')
  const currency = useMemo(() => new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }), [])

  useEffect(() => {
    const load = async () => {
      if (!params?.id) return
      setLoading(true)
      setErr('')
      try {
        const res = await fetch(`/api/account/orders/${params.id}`, { cache: 'no-store' })
        if (!res.ok) {
          const j = await res.json().catch(() => ({}))
          throw new Error(j?.error || 'No se pudo cargar el pedido')
        }
        const j = (await res.json()) as OrderDetail
        setData(j)
      } catch (e: any) {
        setErr(e.message || 'Error')
      } finally {
        setLoading(false)
      }
    }
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params?.id])

  const fmtDate = (d: string) => new Date(d).toLocaleString('es-PE')

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Link href="/account/orders" className="text-blue-600 hover:underline">← Mis pedidos</Link>
          <h1 className="text-2xl font-bold">Detalle de pedido</h1>
        </div>
      </div>

      {err && <div className="mb-4 text-red-600 text-sm">{err}</div>}
      {loading && <div className="text-gray-500">Cargando...</div>}

      {!loading && data && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="border rounded p-4">
              <div className="text-gray-500 text-sm">Pedido</div>
              <div className="font-semibold">{data.id}</div>
            </div>
            <div className="border rounded p-4">
              <div className="text-gray-500 text-sm">Fecha</div>
              <div className="font-semibold">{fmtDate(data.creadoEn)}</div>
            </div>
            <div className="border rounded p-4">
              <div className="text-gray-500 text-sm">Estado</div>
              <div className="font-semibold">{data.estado}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border rounded p-4">
              <div className="text-gray-500 text-sm">Método de pago</div>
              <div className="font-semibold">{data.metodoPago}</div>
            </div>
            <div className="border rounded p-4">
              <div className="text-gray-500 text-sm">Total</div>
              <div className="font-semibold">{currency.format(data.montoTotal)}</div>
            </div>
          </div>

          <div className="border rounded p-4">
            <div className="text-gray-500 text-sm">Tienda</div>
            <div className="font-semibold">{data.tienda?.nombre}</div>
          </div>

          <div className="border rounded p-4">
            <div className="text-gray-500 text-sm mb-2">Dirección de envío</div>
            {data.direccionEnvio ? (
              <div className="space-y-1">
                {data.direccionEnvio.alias && <div className="font-semibold">{data.direccionEnvio.alias}</div>}
                <div>{data.direccionEnvio.direccion}</div>
                {data.direccionEnvio.referencia && <div className="text-sm text-gray-500">{data.direccionEnvio.referencia}</div>}
              </div>
            ) : (
              <div className="text-gray-500 text-sm">Sin dirección (retiro en tienda)</div>
            )}
          </div>

          <div className="overflow-x-auto border rounded">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="text-left p-3">Producto</th>
                  <th className="text-right p-3">Cantidad</th>
                  <th className="text-right p-3">Precio</th>
                  <th className="text-right p-3">Descuento</th>
                  <th className="text-right p-3">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((it) => (
                  <tr key={it.id} className="border-b">
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        {it.producto.imagen ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={it.producto.imagen} alt={it.producto.nombre} className="w-12 h-12 object-cover rounded" />
                        ) : (
                          <div className="w-12 h-12 bg-gray-100 rounded" />
                        )}
                        <div>
                          <div className="font-medium">{it.producto.nombre}</div>
                          <div className="text-xs text-gray-500">{it.producto.marca}</div>
                        </div>
                      </div>
                    </td>
                    <td className="p-3 text-right">{it.cantidad}</td>
                    <td className="p-3 text-right">{currency.format(it.precioUnitario)}</td>
                    <td className="p-3 text-right">{it.descuento ? currency.format(it.descuento) : '-'}</td>
                    <td className="p-3 text-right">{currency.format(it.subtotal)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end">
            <Link href="/account/orders"><Button variant="outline">Volver a mis pedidos</Button></Link>
          </div>
        </div>
      )}
    </div>
  )
}
