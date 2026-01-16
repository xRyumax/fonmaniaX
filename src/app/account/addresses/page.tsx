"use client"

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

interface Address {
  id: string
  alias: string
  direccion: string
  referencia: string | null
}

export default function AccountAddressesPage() {
  const [items, setItems] = useState<Address[]>([])
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState('')

  const [form, setForm] = useState({ alias: '', direccion: '', referencia: '' })
  const [creating, setCreating] = useState(false)

  const [editingId, setEditingId] = useState<string | null>(null)
  const [editForm, setEditForm] = useState({ alias: '', direccion: '', referencia: '' })
  const [savingEdit, setSavingEdit] = useState(false)

  const load = async () => {
    setLoading(true)
    setErr('')
    try {
      const res = await fetch('/api/account/addresses', { cache: 'no-store' })
      if (!res.ok) {
        const j = await res.json().catch(() => ({}))
        throw new Error(j?.error || 'No se pudo cargar')
      }
      const j = (await res.json()) as { items: Address[] }
      setItems(j.items)
    } catch (e: any) {
      setErr(e.message || 'Error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const onCreate = async () => {
    if (!form.alias.trim() || !form.direccion.trim()) return
    setCreating(true)
    try {
      const res = await fetch('/api/account/addresses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ alias: form.alias.trim(), direccion: form.direccion.trim(), referencia: form.referencia.trim() || null }),
      })
      if (!res.ok) {
        const j = await res.json().catch(() => ({}))
        throw new Error(j?.error || 'No se pudo crear')
      }
      setForm({ alias: '', direccion: '', referencia: '' })
      await load()
    } catch (e) {
      // TODO: show toast
    } finally {
      setCreating(false)
    }
  }

  const startEdit = (a: Address) => {
    setEditingId(a.id)
    setEditForm({ alias: a.alias, direccion: a.direccion, referencia: a.referencia || '' })
  }

  const cancelEdit = () => {
    setEditingId(null)
    setEditForm({ alias: '', direccion: '', referencia: '' })
  }

  const saveEdit = async () => {
    if (!editingId) return
    setSavingEdit(true)
    try {
      const res = await fetch(`/api/account/addresses/${editingId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ alias: editForm.alias.trim(), direccion: editForm.direccion.trim(), referencia: editForm.referencia.trim() || null }),
      })
      if (!res.ok) {
        const j = await res.json().catch(() => ({}))
        throw new Error(j?.error || 'No se pudo guardar')
      }
      cancelEdit()
      await load()
    } catch (e) {
      // TODO: show toast
    } finally {
      setSavingEdit(false)
    }
  }

  const onDelete = async (id: string) => {
    if (!confirm('¿Eliminar esta dirección?')) return
    try {
      const res = await fetch(`/api/account/addresses/${id}`, { method: 'DELETE' })
      if (!res.ok) {
        const j = await res.json().catch(() => ({}))
        alert(j?.error || 'No se pudo eliminar')
        return
      }
      await load()
    } catch (e) {
      // ignore
    }
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Link href="/account" className="text-blue-600 hover:underline">← Mi cuenta</Link>
          <h1 className="text-2xl font-bold">Direcciones</h1>
        </div>
      </div>

      {err && <div className="mb-4 text-red-600 text-sm">{err}</div>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="border rounded p-4">
          <h2 className="font-semibold mb-3">Agregar nueva dirección</h2>
          <div className="space-y-3">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Alias</label>
              <input className="w-full border rounded px-3 py-2" value={form.alias} onChange={(e) => setForm((s) => ({ ...s, alias: e.target.value }))} />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Dirección</label>
              <textarea className="w-full border rounded px-3 py-2" value={form.direccion} onChange={(e) => setForm((s) => ({ ...s, direccion: e.target.value }))} />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Referencia (opcional)</label>
              <input className="w-full border rounded px-3 py-2" value={form.referencia} onChange={(e) => setForm((s) => ({ ...s, referencia: e.target.value }))} />
            </div>
            <div>
              <Button onClick={onCreate} disabled={creating}>{creating ? 'Guardando...' : 'Agregar'}</Button>
            </div>
          </div>
        </div>

        <div className="border rounded">
          <div className="p-4 font-semibold border-b">Mis direcciones</div>
          {loading ? (
            <div className="p-4 text-gray-500">Cargando...</div>
          ) : items.length === 0 ? (
            <div className="p-4 text-gray-500">No tienes direcciones guardadas</div>
          ) : (
            <ul className="divide-y">
              {items.map((a) => (
                <li key={a.id} className="p-4">
                  {editingId === a.id ? (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-sm text-gray-600 mb-1">Alias</label>
                        <input className="w-full border rounded px-3 py-2" value={editForm.alias} onChange={(e) => setEditForm((s) => ({ ...s, alias: e.target.value }))} />
                      </div>
                      <div>
                        <label className="block text-sm text-gray-600 mb-1">Dirección</label>
                        <textarea className="w-full border rounded px-3 py-2" value={editForm.direccion} onChange={(e) => setEditForm((s) => ({ ...s, direccion: e.target.value }))} />
                      </div>
                      <div>
                        <label className="block text-sm text-gray-600 mb-1">Referencia</label>
                        <input className="w-full border rounded px-3 py-2" value={editForm.referencia} onChange={(e) => setEditForm((s) => ({ ...s, referencia: e.target.value }))} />
                      </div>
                      <div className="flex gap-2">
                        <Button onClick={saveEdit} disabled={savingEdit}>{savingEdit ? 'Guardando...' : 'Guardar'}</Button>
                        <Button variant="outline" onClick={cancelEdit}>Cancelar</Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="font-medium">{a.alias}</div>
                        <div className="text-sm">{a.direccion}</div>
                        {a.referencia && <div className="text-xs text-gray-500 mt-1">{a.referencia}</div>}
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" onClick={() => startEdit(a)}>Editar</Button>
                        <Button variant="destructive" onClick={() => onDelete(a.id)}>Eliminar</Button>
                      </div>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
