"use client"

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

type OrderRow = {
  id: string
  creadoEn: string
  estado: 'PENDIENTE' | 'COMPLETADA' | 'CANCELADA'
  montoTotal: number
  esOnline: boolean
  direccion: { id: string; alias: string | null; direccion: string } | null
  totalItems: number
}

type ApiResponse = {
  total: number
  skip: number
  take: number
  items: OrderRow[]
}

export default function AccountOrdersPage() {
  const [status, setStatus] = useState<string>('')
  const [page, setPage] = useState(0)
  const take = 10
  const [data, setData] = useState<ApiResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState('')

  const currency = useMemo(() => new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }), [])
  const fmtDate = (d: string) => new Date(d).toLocaleString('es-PE')

  const load = async () => {
    setLoading(true)
    setErr('')
    try {
      const params = new URLSearchParams()
      params.set('take', String(take))
      params.set('skip', String(page * take))
      if (status) params.set('status', status)
      const res = await fetch(`/api/account/orders?${params.toString()}`, { cache: 'no-store' })
      if (!res.ok) throw new Error('Error cargando pedidos')
      const json = (await res.json()) as ApiResponse
      setData(json)
    } catch (e: any) {
      setErr(e.message || 'Error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page])

  const totalPages = data ? Math.max(1, Math.ceil(data.total / take)) : 1

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Link href="/account" className="text-blue-600 hover:underline">← Mi cuenta</Link>
          <h1 className="text-2xl font-bold">Mis pedidos</h1>
        </div>
        <div className="flex gap-2 items-center">
          <select className="border rounded px-3 py-2" value={status} onChange={(e) => { setStatus(e.target.value); setPage(0) }}>
            <option value="">Todos</option>
            <option value="PENDIENTE">Pendiente</option>
            <option value="COMPLETADA">Completada</option>
            <option value="CANCELADA">Cancelada</option>
          </select>
          <Button onClick={() => { setPage(0); load() }}>Filtrar</Button>
        </div>
      </div>

      {err && <div className="mb-4 text-red-600 text-sm">{err}</div>}

      <div className="overflow-x-auto border rounded-lg">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="text-left p-3">Pedido</th>
              <th className="text-left p-3">Fecha</th>
              <th className="text-left p-3">Estado</th>
              <th className="text-right p-3">Total</th>
              <th className="text-right p-3">Items</th>
              <th className="text-right p-3">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={6} className="p-6 text-center text-gray-500">Cargando...</td>
              </tr>
            )}
            {!loading && data && data.items.length === 0 && (
              <tr>
                <td colSpan={6} className="p-6 text-center text-gray-500">No tienes pedidos</td>
              </tr>
            )}
            {!loading && data && data.items.map((o) => (
              <tr key={o.id} className="border-b hover:bg-gray-50">
                <td className="p-3">{o.id}</td>
                <td className="p-3">{fmtDate(o.creadoEn)}</td>
                <td className="p-3">{o.estado}</td>
                <td className="p-3 text-right">{currency.format(o.montoTotal)}</td>
                <td className="p-3 text-right">{o.totalItems}</td>
                <td className="p-3 text-right">
                  <Link href={`/account/orders/${o.id}`}>
                    <Button variant="outline" size="sm">Ver detalle</Button>
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between mt-4">
        <div className="text-sm text-gray-600">
          {data ? `Mostrando ${data.items.length} de ${data.total}` : '—'}
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setPage((p) => Math.max(0, p - 1))} disabled={page === 0}>Anterior</Button>
          <div className="px-2 py-1 text-sm">Página {page + 1} de {totalPages}</div>
          <Button variant="outline" onClick={() => setPage((p) => (p + 1 < totalPages ? p + 1 : p))} disabled={page + 1 >= totalPages}>Siguiente</Button>
        </div>
      </div>
    </div>
  )
}
