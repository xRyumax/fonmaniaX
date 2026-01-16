"use client"

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useSearchParams, useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { 
  ShoppingCart, 
  Search, 
  Filter, 
  Calendar, 
  User, 
  Package, 
  TrendingUp, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Eye,
  Edit,
  RefreshCw,
  Download,
  Loader2,
  CreditCard,
  Truck,
  DollarSign
} from 'lucide-react'

const STATUS_OPTIONS = ['PENDIENTE', 'COMPLETADA', 'CANCELADA'] as const

type OrderRow = {
  id: string
  creadoEn: string
  estado: typeof STATUS_OPTIONS[number]
  montoTotal: number
  esOnline: boolean
  cliente: { id: string; nombre: string; email: string }
  vendedor: { id: string; nombre: string } | null
  totalItems: number
}

type ApiResponse = {
  total: number
  skip: number
  take: number
  items: OrderRow[]
}

export default function AdminOrdersPage() {
  const [q, setQ] = useState('')
  const [status, setStatus] = useState<string>('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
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
      if (status) params.set('status', status)
      if (from) params.set('from', from)
      if (to) params.set('to', to)

      const res = await fetch(`/api/admin/orders?${params.toString()}`, { cache: 'no-store' })
      if (!res.ok) throw new Error('Error cargando pedidos')
      const json = (await res.json()) as ApiResponse
      
      // Filtrar elementos duplicados por ID
      const uniqueItems = json.items.filter((item, index, self) => 
        index === self.findIndex(t => t.id === item.id)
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
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-2xl p-6 border border-blue-100">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
              Gestión de Pedidos
            </h1>
            <p className="text-gray-600 mt-1">Administra y supervisa todos los pedidos de la tienda</p>
            <div className="flex items-center gap-4 mt-3">
              <div className="flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
                <ShoppingCart className="w-4 h-4" />
                {data?.total || 0} pedidos
              </div>
              {data && (
                <div className="flex items-center gap-2 px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                  <CheckCircle className="w-4 h-4" />
                  {data.items.filter(o => o.estado === 'COMPLETADA').length} completados
                </div>
              )}
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <Button variant="outline" onClick={() => load()} className="rounded-xl">
              <RefreshCw className="w-4 h-4 mr-2" />
              Actualizar
            </Button>
            <Button variant="outline" className="rounded-xl">
              <Download className="w-4 h-4 mr-2" />
              Exportar
            </Button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <Card className="border-0 shadow-lg bg-white/90 backdrop-blur-sm">
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="lg:col-span-2">
              <Label htmlFor="search">Buscar pedidos</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  id="search"
                  placeholder="Cliente, email, vendedor, ID..."
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  className="pl-10 rounded-xl border-gray-200"
                />
              </div>
            </div>
            
            <div>
              <Label>Estado</Label>
              <Select value={status || "TODOS"} onValueChange={(value) => setStatus(value === "TODOS" ? "" : value)}>
                <SelectTrigger className="rounded-xl">
                  <SelectValue placeholder="Estado" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="TODOS">Todos</SelectItem>
                  {STATUS_OPTIONS.map((s) => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label htmlFor="from">Desde</Label>
              <Input
                id="from"
                type="date"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                className="rounded-xl"
              />
            </div>
            
            <div>
              <Label htmlFor="to">Hasta</Label>
              <Input
                id="to"
                type="date"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className="rounded-xl"
              />
            </div>
          </div>
          
          <div className="flex items-center gap-2 mt-4">
            <Button onClick={() => { setPage(0); load() }} className="rounded-xl">
              <Filter className="w-4 h-4 mr-2" />
              Filtrar
            </Button>
            <Button 
              variant="outline" 
              onClick={() => { setQ(''); setStatus(''); setFrom(''); setTo(''); setPage(0); load() }}
              className="rounded-xl"
            >
              Limpiar
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Error Display */}
      <AnimatePresence>
        {err && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-red-50 border border-red-200 rounded-xl p-4"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-red-500" />
              <p className="text-red-700 font-medium">{err}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Orders Table */}
      <Card className="border-0 shadow-lg bg-white/90 backdrop-blur-sm">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-b border-gray-100">
                  <TableHead className="font-semibold pl-6">Pedido</TableHead>
                  <TableHead className="font-semibold">Cliente</TableHead>
                  <TableHead className="font-semibold">Fecha</TableHead>
                  <TableHead className="font-semibold text-center">Items</TableHead>
                  <TableHead className="font-semibold text-right">Total</TableHead>
                  <TableHead className="font-semibold">Estado</TableHead>
                  <TableHead className="font-semibold">Origen</TableHead>
                  <TableHead className="font-semibold pr-6">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={`skeleton-${i}`}>
                      <TableCell className="pl-6">
                        <div className="h-4 w-24 bg-gradient-to-r from-gray-100 to-gray-200 rounded animate-pulse" />
                      </TableCell>
                      <TableCell>
                        <div className="space-y-2">
                          <div className="h-4 w-32 bg-gradient-to-r from-gray-100 to-gray-200 rounded animate-pulse" />
                          <div className="h-3 w-24 bg-gradient-to-r from-gray-100 to-gray-200 rounded animate-pulse" />
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="h-4 w-20 bg-gradient-to-r from-gray-100 to-gray-200 rounded animate-pulse" />
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="h-4 w-8 bg-gradient-to-r from-gray-100 to-gray-200 rounded animate-pulse mx-auto" />
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="h-4 w-16 bg-gradient-to-r from-gray-100 to-gray-200 rounded animate-pulse ml-auto" />
                      </TableCell>
                      <TableCell>
                        <div className="h-6 w-20 bg-gradient-to-r from-gray-100 to-gray-200 rounded-full animate-pulse" />
                      </TableCell>
                      <TableCell>
                        <div className="h-6 w-16 bg-gradient-to-r from-gray-100 to-gray-200 rounded-full animate-pulse" />
                      </TableCell>
                      <TableCell className="pr-6">
                        <div className="h-8 w-16 bg-gradient-to-r from-gray-100 to-gray-200 rounded-lg animate-pulse ml-auto" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : data && data.items.length > 0 ? (
                  data.items.map((order, i) => {
                    const getStatusConfig = (estado: string) => {
                      switch (estado) {
                        case 'COMPLETADA':
                          return { bg: 'bg-green-100', text: 'text-green-700', icon: CheckCircle }
                        case 'PENDIENTE':
                          return { bg: 'bg-yellow-100', text: 'text-yellow-700', icon: Clock }
                        case 'CANCELADA':
                          return { bg: 'bg-red-100', text: 'text-red-700', icon: XCircle }
                        default:
                          return { bg: 'bg-gray-100', text: 'text-gray-700', icon: AlertCircle }
                      }
                    }
                    
                    const statusConfig = getStatusConfig(order.estado)
                    const StatusIcon = statusConfig.icon
                    
                    return (
                      <TableRow
                        key={order.id}
                        className="border-b border-gray-50 hover:bg-gradient-to-r hover:from-blue-50/50 hover:to-cyan-50/50 transition-all duration-200"
                      >
                        <TableCell className="pl-6">
                          <Link href={`/admin/orders/${order.id}`} className="font-medium text-blue-600 hover:text-blue-800 hover:underline">
                            #{order.id.substring(0, 8)}
                          </Link>
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-semibold text-gray-900">{order.cliente?.nombre || 'Cliente'}</p>
                            <p className="text-sm text-gray-500">{order.cliente?.email || ''}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <p className="font-medium text-gray-900">
                              {new Date(order.creadoEn).toLocaleDateString('es-PE')}
                            </p>
                            <p className="text-gray-500">
                              {new Date(order.creadoEn).toLocaleTimeString('es-PE', { 
                                hour: '2-digit', 
                                minute: '2-digit' 
                              })}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge variant="outline" className="rounded-full">
                            <Package className="w-3 h-3 mr-1" />
                            {order.totalItems}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right font-semibold text-gray-900">
                          {currency.format(order.montoTotal)}
                        </TableCell>
                        <TableCell>
                          <Badge className={`${statusConfig.bg} ${statusConfig.text} rounded-full border-0`}>
                            <StatusIcon className="w-3 h-3 mr-1" />
                            {order.estado}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge 
                            variant={order.esOnline ? "default" : "secondary"}
                            className={`rounded-full ${
                              order.esOnline 
                                ? 'bg-blue-100 text-blue-700 hover:bg-blue-200' 
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                          >
                            {order.esOnline ? (
                              <><CreditCard className="w-3 h-3 mr-1" /> Online</>
                            ) : (
                              <><Truck className="w-3 h-3 mr-1" /> Tienda</>
                            )}
                          </Badge>
                        </TableCell>
                        <TableCell className="pr-6">
                          <div className="flex items-center gap-2">
                            <Link href={`/admin/orders/${order.id}`}>
                              <Button variant="outline" size="sm" className="rounded-lg">
                                <Eye className="w-4 h-4 mr-1" />
                                Ver
                              </Button>
                            </Link>
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })
                ) : (
                  <TableRow>
                    <TableCell colSpan={8} className="h-32 text-center">
                      <div className="flex flex-col items-center justify-center">
                        <ShoppingCart className="w-12 h-12 text-gray-300 mb-4" />
                        <p className="text-gray-500 font-medium">No se encontraron pedidos</p>
                        <p className="text-gray-400 text-sm">Intenta ajustar los filtros de búsqueda</p>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
          
          {/* Pagination */}
          {data && totalPages > 1 && (
            <div className="flex items-center justify-between p-6 border-t border-gray-100">
              <div className="text-sm text-gray-600">
                Mostrando {data.items.length} de {data.total} pedidos
              </div>
              <div className="flex items-center gap-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setPage(p => Math.max(0, p - 1))} 
                  disabled={page === 0}
                  className="rounded-lg"
                >
                  Anterior
                </Button>
                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    const pageNum = Math.max(0, Math.min(totalPages - 5, page - 2)) + i
                    return (
                      <Button
                        key={`page-${pageNum}`}
                        variant={pageNum === page ? "default" : "outline"}
                        size="sm"
                        onClick={() => setPage(pageNum)}
                        className={`rounded-lg w-8 h-8 p-0 ${
                          pageNum === page 
                            ? 'bg-gradient-to-r from-blue-600 to-cyan-600' 
                            : ''
                        }`}
                      >
                        {pageNum + 1}
                      </Button>
                    )
                  })}
                </div>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setPage(p => (p + 1 < totalPages ? p + 1 : p))} 
                  disabled={page + 1 >= totalPages}
                  className="rounded-lg"
                >
                  Siguiente
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  )
}
