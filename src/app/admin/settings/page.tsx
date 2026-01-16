"use client"

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'

interface Tienda {
  id: string
  nombre: string
  direccion: string
  telefono: string
  horario?: string | null
  ubicacion_gps?: string | null
  creadoEn?: string
}

export default function AdminSettingsPage() {
  const [data, setData] = useState<Tienda | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [err, setErr] = useState('')
  const [ok, setOk] = useState('')

  const load = async () => {
    setLoading(true)
    setErr('')
    setOk('')
    try {
      const res = await fetch('/api/admin/settings', { cache: 'no-store' })
      if (!res.ok) throw new Error('No se pudo cargar la configuración')
      const json = (await res.json()) as Tienda
      setData(json)
    } catch (e: any) {
      setErr(e.message || 'Error')
    } finally {
      setLoading(false)
    }
  }

  const save = async () => {
    if (!data) return
    setSaving(true)
    setErr('')
    setOk('')
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre: data.nombre,
          direccion: data.direccion,
          telefono: data.telefono,
          horario: data.horario ?? null,
          ubicacion_gps: data.ubicacion_gps ?? null,
        }),
      })
      if (!res.ok) throw new Error('No se pudo guardar la configuración')
      const json = (await res.json()) as Tienda
      setData(json)
      setOk('Configuración guardada correctamente')
    } catch (e: any) {
      setErr(e.message || 'Error')
    } finally {
      setSaving(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <h1 className="text-2xl font-bold mb-6">Configuración</h1>

      {loading && <div className="text-gray-500">Cargando...</div>}

      {err && <div className="mb-4 text-red-600 text-sm">{err}</div>}
      {ok && <div className="mb-4 text-green-600 text-sm">{ok}</div>}

      {!loading && data && (
        <div className="space-y-4 bg-white border rounded-xl p-4">
          <div>
            <label className="block text-sm font-medium mb-1">Nombre</label>
            <input
              className="border rounded-md px-3 py-2 w-full"
              value={data.nombre}
              onChange={(e) => setData({ ...data, nombre: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Dirección</label>
            <input
              className="border rounded-md px-3 py-2 w-full"
              value={data.direccion}
              onChange={(e) => setData({ ...data, direccion: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Teléfono</label>
              <input
                className="border rounded-md px-3 py-2 w-full"
                value={data.telefono}
                onChange={(e) => setData({ ...data, telefono: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Horario</label>
              <input
                className="border rounded-md px-3 py-2 w-full"
                value={data.horario || ''}
                onChange={(e) => setData({ ...data, horario: e.target.value })}
                placeholder="Lun-Sab 9:00 - 20:00"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Ubicación GPS</label>
            <input
              className="border rounded-md px-3 py-2 w-full"
              value={data.ubicacion_gps || ''}
              onChange={(e) => setData({ ...data, ubicacion_gps: e.target.value })}
              placeholder="-12.0464,-77.0428"
            />
          </div>

          <div className="flex justify-end">
            <Button onClick={save} disabled={saving}>{saving ? 'Guardando...' : 'Guardar'}</Button>
          </div>
        </div>
      )}
    </div>
  )
}
