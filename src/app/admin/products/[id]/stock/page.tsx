"use client"

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { Button } from '@/components/ui/button'

type Store = { id: string; nombre: string }

type InventoryRow = {
  tiendaId: string
  tiendaNombre: string
  cantidad: string
  stockMinimo: string
}

export default function AdminProductStockPage() {
  const params = useParams<{ id: string }>()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [err, setErr] = useState('')
  const [okMsg, setOkMsg] = useState('')
  const [rows, setRows] = useState<InventoryRow[]>([])
  const [initialRows, setInitialRows] = useState<InventoryRow[]>([])

  const load = async () => {
    if (!params?.id) return
    setLoading(true)
    setErr('')
    try {
      const [storesRes, invRes] = await Promise.all([
        fetch('/api/admin/stores', { cache: 'no-store' }),
        fetch(`/api/admin/products/${params.id}/inventory`, { cache: 'no-store' }),
      ])
      if (!storesRes.ok) throw new Error('No se pudieron cargar tiendas')
      if (!invRes.ok && invRes.status !== 404) throw new Error('No se pudo cargar inventario')

      const storesJson = await storesRes.json()
      const invJson = invRes.ok ? await invRes.json() : { items: [] }

      const invMap: Record<string, { cantidad: number; stockMinimo: number }> = {}
      for (const it of invJson.items || []) invMap[it.tiendaId] = { cantidad: it.cantidad, stockMinimo: it.stockMinimo }

      const list: InventoryRow[] = (storesJson.items || []).map((s: Store) => ({
        tiendaId: s.id,
        tiendaNombre: s.nombre,
        cantidad: String(invMap[s.id]?.cantidad ?? 0),
        stockMinimo: String(invMap[s.id]?.stockMinimo ?? 5),
      }))
      setRows(list)
      setInitialRows(list)
    } catch (e: any) {
      setErr(e.message || 'Error cargando datos')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params?.id])

  const save = async () => {
    if (!params?.id) return
    setSaving(true)
    setErr('')
    setOkMsg('')
    try {
      // Validación: no permitir números negativos ni NaN
      for (const r of rows) {
        const cantidad = parseInt(r.cantidad || '0', 10)
        const stockMinimo = parseInt(r.stockMinimo || '5', 10)
        if (Number.isNaN(cantidad) || Number.isNaN(stockMinimo)) {
          throw new Error('Los valores deben ser números válidos')
        }
        if (cantidad < 0 || stockMinimo < 0) {
          throw new Error('No se permiten valores negativos en stock o stock mínimo')
        }
      }

      const payload = rows.map((r) => ({
        tiendaId: r.tiendaId,
        cantidad: Math.max(0, parseInt(r.cantidad || '0', 10) || 0),
        stockMinimo: Math.max(0, parseInt(r.stockMinimo || '5', 10) || 5),
      }))
      const res = await fetch(`/api/admin/products/${params.id}/inventory`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: payload }),
      })
      if (!res.ok) {
        const j = await res.json().catch(() => ({}))
        throw new Error(j?.error || 'No se pudo guardar inventario')
      }
      await load()
      setOkMsg('Inventario guardado correctamente')
    } catch (e: any) {
      setErr(e.message || 'Error')
    } finally {
      setSaving(false)
    }
  }

  const isDirty = () => {
    if (rows.length !== initialRows.length) return true
    for (let i = 0; i < rows.length; i++) {
      if (
        rows[i].tiendaId !== initialRows[i].tiendaId ||
        rows[i].cantidad !== initialRows[i].cantidad ||
        rows[i].stockMinimo !== initialRows[i].stockMinimo
      ) {
        return true
      }
    }
    return false
  }

  const resetChanges = () => {
    setRows(initialRows)
    setErr('')
    setOkMsg('')
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Link href={`/admin/products/${params?.id}/edit`} className="text-blue-600 hover:underline">← Volver</Link>
          <h1 className="text-2xl font-bold">Gestión de Stock</h1>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={resetChanges} disabled={saving || loading || !isDirty()}>Revertir cambios</Button>
          <Button onClick={save} disabled={saving || loading || !isDirty()}>{saving ? 'Guardando...' : 'Guardar'}</Button>
        </div>
      </div>

      {err && <div className="mb-4 text-red-600 text-sm">{err}</div>}
      {okMsg && <div className="mb-4 text-green-600 text-sm">{okMsg}</div>}
      {loading && <div className="text-gray-500">Cargando...</div>}

      {!loading && (
        <div className="overflow-x-auto border rounded-lg">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left p-3">Tienda</th>
                <th className="text-right p-3">Cantidad</th>
                <th className="text-right p-3">Stock mínimo</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, idx) => {
                const belowMin = (parseInt(r.cantidad || '0', 10) || 0) < (parseInt(r.stockMinimo || '0', 10) || 0)
                return (
                <tr key={r.tiendaId} className={`border-b ${belowMin ? 'bg-red-50' : ''}`}>
                  <td className="p-3">{r.tiendaNombre}</td>
                  <td className="p-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button type="button" variant="outline" size="sm" onClick={() => {
                        setRows((prev) => prev.map((it, i) => {
                          if (i !== idx) return it
                          const next = Math.max(0, (parseInt(it.cantidad || '0', 10) || 0) - 1)
                          return { ...it, cantidad: String(next) }
                        }))
                      }}>-</Button>
                      <input
                        type="number"
                        className="border rounded px-3 py-2 w-32 text-right"
                        min={0}
                        value={r.cantidad}
                        onChange={(e) => {
                          const v = e.target.value
                          setRows((prev) => prev.map((it, i) => (i === idx ? { ...it, cantidad: v } : it)))
                        }}
                      />
                      <Button type="button" variant="outline" size="sm" onClick={() => {
                        setRows((prev) => prev.map((it, i) => {
                          if (i !== idx) return it
                          const next = Math.max(0, (parseInt(it.cantidad || '0', 10) || 0) + 1)
                          return { ...it, cantidad: String(next) }
                        }))
                      }}>+</Button>
                    </div>
                  </td>
                  <td className="p-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button type="button" variant="outline" size="sm" onClick={() => {
                        setRows((prev) => prev.map((it, i) => {
                          if (i !== idx) return it
                          const next = Math.max(0, (parseInt(it.stockMinimo || '0', 10) || 0) - 1)
                          return { ...it, stockMinimo: String(next) }
                        }))
                      }}>-</Button>
                      <input
                        type="number"
                        className="border rounded px-3 py-2 w-32 text-right"
                        min={0}
                        value={r.stockMinimo}
                        onChange={(e) => {
                          const v = e.target.value
                          setRows((prev) => prev.map((it, i) => (i === idx ? { ...it, stockMinimo: v } : it)))
                        }}
                      />
                      <Button type="button" variant="outline" size="sm" onClick={() => {
                        setRows((prev) => prev.map((it, i) => {
                          if (i !== idx) return it
                          const next = Math.max(0, (parseInt(it.stockMinimo || '0', 10) || 0) + 1)
                          return { ...it, stockMinimo: String(next) }
                        }))
                      }}>+</Button>
                    </div>
                  </td>
                </tr>
              )})}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
