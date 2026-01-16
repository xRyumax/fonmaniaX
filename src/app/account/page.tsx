"use client"

import { useEffect, useMemo, useState } from 'react'
import { fetchMe, MeResponse } from '@/lib/auth'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Package, User as UserIcon, MapPin as MapPinIcon, LogOut } from 'lucide-react'

import { useRouter } from 'next/navigation'

export default function AccountHomePage() {
  const [me, setMe] = useState<MeResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [orders, setOrders] = useState<{
    id: string
    creadoEn: string
    estado: string
    montoTotal: number
    totalItems: number
  }[]>([])
  const [ordersLoading, setOrdersLoading] = useState(false)
  const currency = useMemo(() => new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }), [])

  const router = useRouter()

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      const resp = await fetchMe()
      setMe(resp)
      // Si el usuario es ADMIN, redirigimos al dashboard de admin
      if (resp?.role === 'ADMIN') {
        router.replace('/admin')
        return
      }
      setLoading(false)

      if (resp) {
        setOrdersLoading(true)
        try {
          const res = await fetch('/api/account/orders?take=3', { cache: 'no-store' })
          if (res.ok) {
            const j = await res.json()
            setOrders(j.items || [])
          }
        } finally {
          setOrdersLoading(false)
        }
      }
    }
    load()
  }, [])

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-gray-600">Cargando...</div>
  }

  if (!me) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <h1 className="text-xl font-semibold">Necesitas iniciar sesión</h1>
        <p className="text-gray-600">Por favor inicia sesión para ver tu panel de cliente.</p>
        <Link href="/">
          <Button>Ir al inicio</Button>
        </Link>
      </div>
    )
  }

  const onLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
    } catch {}
    // Limpieza opcional de token local, si lo hubiera
    try { localStorage.removeItem('token') } catch {}
    window.location.href = '/'
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6 rounded-2xl border bg-gradient-to-r from-purple-50 to-blue-50 p-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-[#7100E4] text-white flex items-center justify-center text-xl font-bold">
            {(me.name || '?').charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-bold">Hola, {me.name}</h1>
            {me.email ? (<p className="text-sm text-gray-600">{me.email}</p>) : null}
          </div>
        </div>
        <Button variant="outline" onClick={onLogout} className="gap-2">
          <LogOut className="w-4 h-4" /> Cerrar sesión
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Link href="/account/orders" className="group rounded-2xl border p-5 bg-white hover:shadow-lg transition">
          <div className="flex items-start gap-4">
            <div className="rounded-xl bg-purple-100 text-purple-700 p-3">
              <Package className="w-6 h-6" />
            </div>
            <div>
              <div className="text-gray-500">Pedidos recientes</div>
              <div className="text-lg font-semibold mt-1 flex items-center gap-1">Ver tus pedidos</div>
            </div>
          </div>
        </Link>

        <Link href="/account/profile" className="group rounded-2xl border p-5 bg-white hover:shadow-lg transition">
          <div className="flex items-start gap-4">
            <div className="rounded-xl bg-blue-100 text-blue-700 p-3">
              <UserIcon className="w-6 h-6" />
            </div>
            <div>
              <div className="text-gray-500">Perfil</div>
              <div className="text-lg font-semibold mt-1">Editar información personal</div>
            </div>
          </div>
        </Link>

        <Link href="/account/addresses" className="group rounded-2xl border p-5 bg-white hover:shadow-lg transition">
          <div className="flex items-start gap-4">
            <div className="rounded-xl bg-green-100 text-green-700 p-3">
              <MapPinIcon className="w-6 h-6" />
            </div>
            <div>
              <div className="text-gray-500">Direcciones</div>
              <div className="text-lg font-semibold mt-1">Gestionar direcciones de envío</div>
            </div>
          </div>
        </Link>
      </div>

      <div className="border rounded-2xl bg-white">
        <div className="p-4 font-semibold border-b">Tus últimos pedidos</div>
        {ordersLoading ? (
          <div className="p-4">
            <div className="animate-pulse space-y-3">
              <div className="h-6 bg-gray-100 rounded" />
              <div className="h-6 bg-gray-100 rounded" />
              <div className="h-6 bg-gray-100 rounded" />
            </div>
          </div>
        ) : orders.length === 0 ? (
          <div className="p-6 text-gray-500">Aún no tienes pedidos.</div>
        ) : (
          <ul className="divide-y">
            {orders.map((o) => (
              <li key={o.id} className="p-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="font-medium truncate">Pedido {o.id}</div>
                  <div className="mt-1 flex items-center gap-2 text-xs text-gray-500">
                    <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-700">{o.estado}</span>
                    <span>·</span>
                    <span>{new Date(o.creadoEn).toLocaleString('es-PE')}</span>
                    <span>·</span>
                    <span>{o.totalItems} items</span>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="font-semibold">{currency.format(o.montoTotal)}</div>
                  <Link href={`/account/orders/${o.id}`}>
                    <Button variant="outline" size="sm">Ver</Button>
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
