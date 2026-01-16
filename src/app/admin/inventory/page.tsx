"use client"

import { useEffect, useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'

 type InventoryRow = {
  productoId: string
  codigo: string
  nombre: string
  marca: string
  tipo: 'CELULAR' | 'ACCESORIO'
  precio: number
  cantidad: number
  stockMinimo: number
  tienda: { id: string; nombre: string }
  bajoStock: boolean
}

type ApiResponse = {
  total: number
  skip: number
  take: number
  items: InventoryRow[]
}

export default function AdminInventoryPage() {
  const [q, setQ] = useState('')
  const [low, setLow] = useState(false)
  const [page, setPage] = useState(0)
  const take = 20
  const [data, setData] = useState<ApiResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState('')

  const currency = useMemo(() => new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }), [])

  const load = async () => {
    setLoading(true)
    setErr('')
    try {
      const params = new URLSearchParams()
      params.set('take', String(take))
      params.set('skip', String(page * take))
      if (q.trim()) params.set('q', q.trim())
      if (low) params.set('lowStock', '1')
      const res = await fetch(`/api/admin/inventory?${params.toString()}`, { cache: 'no-store' })
      if (!res.ok) throw new Error('Error cargando inventario')
      const json = (await res.json()) as ApiResponse
      
      // Filtrar elementos duplicados por combinación única de producto y tienda
      const uniqueItems = json.items.filter((item, index, self) => 
        index === self.findIndex(t => t.productoId === item.productoId && t.tienda.id === item.tienda.id)
      )
      
      setData({
        ...json,
        items: uniqueItems
      })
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
        <h1 className="text-2xl font-bold">Inventario</h1>
        <a href="/admin/inventory/import">
          <Button variant="outline">Importar Inventario</Button>
        </a>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Buscar (nombre, marca, SKU)"
          className="border rounded-md px-3 py-2 w-full"
        />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={low} onChange={(e) => setLow(e.target.checked)} />
          Solo bajo stock
        </label>
        <div className="flex gap-2">
          <Button onClick={() => { setPage(0); load() }}>Filtrar</Button>
          <Button variant="outline" onClick={() => { setQ(''); setLow(false); setPage(0); load() }}>Limpiar</Button>
        </div>
      </div>

      {err && <div className="mb-4 text-red-600 text-sm">{err}</div>}

      <div className="overflow-x-auto border rounded-lg">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="text-left p-3">SKU</th>
              <th className="text-left p-3">Producto</th>
              <th className="text-left p-3">Marca</th>
              <th className="text-left p-3">Tipo</th>
              <th className="text-right p-3">Precio</th>
              <th className="text-right p-3">Stock</th>
              <th className="text-right p-3">Mín.</th>
              <th className="text-left p-3">Tienda</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={8} className="p-6 text-center text-gray-500">Cargando...</td>
              </tr>
            )}
            {!loading && data && data.items.length === 0 && (
              <tr>
                <td colSpan={8} className="p-6 text-center text-gray-500">Sin resultados</td>
              </tr>
            )}
            {!loading && data && data.items.map((r) => (
              <tr key={`${r.productoId}-${r.tienda.id}`} className={`border-b hover:bg-gray-50 ${r.bajoStock ? 'bg-red-50' : ''}`}>
                <td className="p-3">{r.codigo}</td>
                <td className="p-3 font-medium">{r.nombre}</td>
                <td className="p-3">{r.marca}</td>
                <td className="p-3">{r.tipo}</td>
                <td className="p-3 text-right">{currency.format(r.precio)}</td>
                <td className="p-3 text-right">{r.cantidad}</td>
                <td className="p-3 text-right">{r.stockMinimo}</td>
                <td className="p-3">{r.tienda?.nombre || '-'}</td>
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
