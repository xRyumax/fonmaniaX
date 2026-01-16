"use client"

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

interface Profile {
  id: string
  nombre: string
  email: string
  dni: string
  creadoEn: string
  telefonos: { id: string; numero: string; tipo: string }[]
}

export default function AccountProfilePage() {
  const [data, setData] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState('')

  const [nombre, setNombre] = useState('')
  const [email, setEmail] = useState('')
  const [saving, setSaving] = useState(false)
  const [saveMsg, setSaveMsg] = useState('')

  const load = async () => {
    setLoading(true)
    setErr('')
    try {
      const res = await fetch('/api/account/profile', { cache: 'no-store' })
      if (!res.ok) {
        const j = await res.json().catch(() => ({}))
        throw new Error(j?.error || 'No se pudo cargar el perfil')
      }
      const j = (await res.json()) as Profile
      setData(j)
      setNombre(j.nombre)
      setEmail(j.email)
    } catch (e: any) {
      setErr(e.message || 'Error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const onSave = async () => {
    setSaving(true)
    setSaveMsg('')
    try {
      const res = await fetch('/api/account/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre, email }),
      })
      if (!res.ok) {
        const j = await res.json().catch(() => ({}))
        throw new Error(j?.error || 'No se pudo guardar')
      }
      setSaveMsg('Guardado correctamente')
      await load()
    } catch (e: any) {
      setSaveMsg(e.message || 'Error al guardar')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Link href="/account" className="text-blue-600 hover:underline">← Mi cuenta</Link>
          <h1 className="text-2xl font-bold">Perfil</h1>
        </div>
      </div>

      {err && <div className="mb-4 text-red-600 text-sm">{err}</div>}
      {loading && <div className="text-gray-500">Cargando...</div>}

      {!loading && data && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Nombre</label>
              <input className="w-full border rounded px-3 py-2" value={nombre} onChange={(e) => setNombre(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Email</label>
              <input className="w-full border rounded px-3 py-2" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="flex gap-2 items-center">
              <Button onClick={onSave} disabled={saving}>{saving ? 'Guardando...' : 'Guardar cambios'}</Button>
              {saveMsg && <span className="text-sm text-gray-600">{saveMsg}</span>}
            </div>
          </div>

          <div className="space-y-4">
            <div className="border rounded p-4">
              <div className="text-gray-500 text-sm">DNI</div>
              <div className="font-semibold">{data.dni}</div>
            </div>
            <div className="border rounded p-4">
              <div className="text-gray-500 text-sm mb-2">Teléfonos</div>
              {data.telefonos.length === 0 ? (
                <div className="text-sm text-gray-500">No hay teléfonos registrados</div>
              ) : (
                <ul className="space-y-2">
                  {data.telefonos.map(t => (
                    <li key={t.id} className="flex items-center justify-between">
                      <div>
                        <div className="font-medium">{t.numero}</div>
                        <div className="text-xs text-gray-500">{t.tipo}</div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
