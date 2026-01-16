"use client"

import { useEffect, useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'

type CustomerRow = {
  id: string
  nombre: string
  email: string
  dni: string
  creadoEn: string
  ventasCount: number
}

type ApiResponse = {
  total: number
  skip: number
  take: number
  items: CustomerRow[]
}

export default function AdminCustomersPage() {
  const [q, setQ] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [page, setPage] = useState(0)
  const take = 20
  const [data, setData] = useState<ApiResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState('')

  const load = async () => {
    setLoading(true)
    setErr('')
    try {
      const params = new URLSearchParams()
      params.set('take', String(take))
      params.set('skip', String(page * take))
      if (q.trim()) params.set('q', q.trim())
      if (from) params.set('from', from)
      if (to) params.set('to', to)
      const res = await fetch(`/api/admin/customers?${params.toString()}`, { cache: 'no-store' })
      if (!res.ok) throw new Error('Error cargando clientes')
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
        <h1 className="text-2xl font-bold">Clientes</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Buscar (nombre, email, DNI)"
          className="border rounded-md px-3 py-2 w-full"
        />
        <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="border rounded-md px-3 py-2 w-full" />
        <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="border rounded-md px-3 py-2 w-full" />
        <div className="flex gap-2">
          <Button onClick={() => { setPage(0); load() }}>Filtrar</Button>
          <Button variant="outline" onClick={() => { setQ(''); setFrom(''); setTo(''); setPage(0); load() }}>Limpiar</Button>
        </div>
      </div>

      {err && <div className="mb-4 text-red-600 text-sm">{err}</div>}

      <div className="overflow-x-auto border rounded-lg">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="text-left p-3">Cliente</th>
              <th className="text-left p-3">Email</th>
              <th className="text-left p-3">DNI</th>
              <th className="text-right p-3">Pedidos</th>
              <th className="text-left p-3">Fecha Registro</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={5} className="p-6 text-center text-gray-500">Cargando...</td>
              </tr>
            )}
            {!loading && data && data.items.length === 0 && (
              <tr>
                <td colSpan={5} className="p-6 text-center text-gray-500">Sin resultados</td>
              </tr>
            )}
            {!loading && data && data.items.map((c) => (
              <tr key={c.id} className="border-b hover:bg-gray-50">
                <td className="p-3 font-medium">{c.nombre}</td>
                <td className="p-3">{c.email}</td>
                <td className="p-3">{c.dni}</td>
                <td className="p-3 text-right">{c.ventasCount}</td>
                <td className="p-3">{new Date(c.creadoEn).toLocaleString()}</td>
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
