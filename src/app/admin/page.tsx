"use client"

import { useEffect, useMemo, useState, useCallback } from 'react'
import { fetchMe, MeResponse } from '@/lib/auth'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'
import { motion } from 'framer-motion'
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  ShoppingCart,
  Users,
  Package,
  BarChart3,
  Activity,
  CreditCard,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  Filter,
  Download,
  RefreshCw,
  MoreVertical,
  Loader2,
  AlertCircle,
  CheckCircle,
  Clock
} from 'lucide-react'
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts'

type Summary = {
  ingresos: number
  ingresosAnterior: number
  pedidos: number
  pedidosAnterior: number
  nuevosClientes: number
  clientesAnterior: number
  productosVendidos: number
  productosAnterior: number
  topProducto: { id: string; nombre: string; cantidad: number } | null
  ventasPorDia: { dia: string; ventas: number }[]
  topCategorias: { nombre: string; cantidad: number }[]
  pedidosRecientes: { id: string; cliente: string; total: number; estado: string; fecha: string }[]
}

// --- Componentes de UI --- //

const StatCard = ({ title, value, change, icon: Icon, formatAsCurrency = false }: any) => {
  const isPositive = change >= 0
  const currency = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' })

  const getGradientColors = (title: string) => {
    switch (title) {
      case 'Ingresos Totales': return 'from-green-500 to-emerald-600'
      case 'Pedidos': return 'from-blue-500 to-cyan-600'
      case 'Nuevos Clientes': return 'from-purple-500 to-violet-600'
      case 'Artículos Vendidos': return 'from-orange-500 to-red-600'
      default: return 'from-gray-500 to-gray-600'
    }
  }

  return (
    <Card className="relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 bg-white/90 backdrop-blur-sm group">
      <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r ${getGradientColors(title)}`}></div>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-gray-600">{title}</CardTitle>
        <div className={`p-2 rounded-xl bg-gradient-to-r ${getGradientColors(title)} shadow-lg group-hover:scale-110 transition-transform duration-300`}>
          <Icon className="h-5 w-5 text-white" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold text-gray-900 mb-2">
          {formatAsCurrency ? currency.format(value) : value.toLocaleString()}
        </div>
        <div className="flex items-center gap-2">
          <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
            isPositive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
          }`}>
            {isPositive ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
            {Math.abs(change).toFixed(1)}%
          </div>
          <span className="text-xs text-gray-500">vs período anterior</span>
        </div>
      </CardContent>
    </Card>
  )
}

const VentasChart = ({ data }: { data: { dia: string; ventas: number }[] }) => (
  <Card className="col-span-1 lg:col-span-2 border-0 shadow-lg bg-white/90 backdrop-blur-sm">
    <CardHeader className="pb-4">
      <div className="flex items-center justify-between">
        <div>
          <CardTitle className="text-xl font-bold text-gray-900">Resumen de Ingresos</CardTitle>
          <CardDescription className="text-gray-600 mt-1">Evolución de los ingresos en el periodo seleccionado</CardDescription>
        </div>
        <div className="p-2 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 shadow-lg">
          <BarChart3 className="h-5 w-5 text-white" />
        </div>
      </div>
    </CardHeader>
    <CardContent className="pl-2">
      <ResponsiveContainer width="100%" height={350}>
        <AreaChart data={data}>
          <defs>
            <linearGradient id="colorVentas" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="#10b981" stopOpacity={0.1}/>
            </linearGradient>
          </defs>
          <XAxis 
            dataKey="dia" 
            stroke="#6b7280" 
            fontSize={12} 
            tickLine={false} 
            axisLine={false}
            tick={{ fill: '#6b7280' }}
          />
          <YAxis 
            stroke="#6b7280" 
            fontSize={12} 
            tickLine={false} 
            axisLine={false} 
            tickFormatter={(value) => `S/.${value}`}
            tick={{ fill: '#6b7280' }}
          />
          <Tooltip 
            formatter={(value: any) => [`S/.${value.toFixed(2)}`, 'Ventas']}
            contentStyle={{
              backgroundColor: 'rgba(255, 255, 255, 0.95)',
              border: 'none',
              borderRadius: '12px',
              boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)'
            }}
          />
          <Area 
            type="monotone" 
            dataKey="ventas" 
            stroke="#10b981" 
            strokeWidth={3}
            fillOpacity={1} 
            fill="url(#colorVentas)" 
          />
        </AreaChart>
      </ResponsiveContainer>
    </CardContent>
  </Card>
)

const PedidosRecientes = ({ data }: { data: { id: string; cliente: string; total: number; estado: string; fecha: string }[] }) => {
  const currency = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' })
  
  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'COMPLETADO': 
        return { 
          bg: 'bg-green-50', 
          text: 'text-green-700', 
          badge: 'bg-green-100 text-green-800',
          icon: CheckCircle 
        };
      case 'PENDIENTE': 
        return { 
          bg: 'bg-yellow-50', 
          text: 'text-yellow-700', 
          badge: 'bg-yellow-100 text-yellow-800',
          icon: Clock 
        };
      case 'CANCELADO': 
        return { 
          bg: 'bg-red-50', 
          text: 'text-red-700', 
          badge: 'bg-red-100 text-red-800',
          icon: AlertCircle 
        };
      default: 
        return { 
          bg: 'bg-gray-50', 
          text: 'text-gray-700', 
          badge: 'bg-gray-100 text-gray-800',
          icon: ShoppingCart 
        };
    }
  }

  return (
    <Card className="col-span-1 lg:col-span-1 border-0 shadow-lg bg-white/90 backdrop-blur-sm">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-xl font-bold text-gray-900">Pedidos Recientes</CardTitle>
            <CardDescription className="text-gray-600 mt-1">Últimos {data.length} pedidos procesados</CardDescription>
          </div>
          <div className="p-2 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-600 shadow-lg">
            <ShoppingCart className="h-5 w-5 text-white" />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {data.map((pedido) => {
            const statusConfig = getStatusConfig(pedido.estado)
            const StatusIcon = statusConfig.icon
            
            return (
              <div key={pedido.id} className="group p-4 rounded-xl border border-gray-100 hover:border-gray-200 hover:shadow-md transition-all duration-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${statusConfig.bg}`}>
                      <StatusIcon className={`h-4 w-4 ${statusConfig.text}`} />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 group-hover:text-indigo-600 transition-colors">
                        {pedido.cliente}
                      </p>
                      <p className="text-xs text-gray-500">
                        ID: {pedido.id.substring(0, 8)}...
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-gray-900 mb-1">
                      {currency.format(pedido.total)}
                    </p>
                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${statusConfig.badge}`}>
                      {pedido.estado}
                    </span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
        <div className="mt-4 pt-4 border-t border-gray-100">
          <Link href="/admin/orders">
            <Button variant="outline" className="w-full rounded-xl border-gray-200 hover:bg-gray-50">
              Ver todos los pedidos
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}

// --- Página Principal del Dashboard --- //

export default function AdminDashboardPage() {
  const [me, setMe] = useState<MeResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [range, setRange] = useState<'7d' | '30d' | '90d'>('30d')
  const [summary, setSummary] = useState<Summary | null>(null)
  const [err, setErr] = useState<string>('')
  const [refreshing, setRefreshing] = useState(false)

  const loadSummary = useCallback(async () => {
    setRefreshing(true)
    setErr('')
    try {
      const res = await fetch(`/api/admin/metrics/summary?range=${range}`, { cache: 'no-store' })
      if (!res.ok) throw new Error('Error cargando KPIs')
      const data = await res.json()
      setSummary(data)
    } catch (e: any) {
      setErr(e.message || 'Error')
      setSummary(null)
    } finally {
      setRefreshing(false)
    }
  }, [range])

  useEffect(() => {
    const loadUser = async () => {
      try {
        const resp = await fetchMe()
        setMe(resp)
        if (resp?.role === 'ADMIN') {
          loadSummary()
        }
      } catch (e) {
        setMe(null)
      } finally {
        setLoading(false)
      }
    }
    loadUser()
  }, [loadSummary])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-indigo-600 mx-auto mb-4" />
          <p className="text-gray-600">Cargando dashboard...</p>
        </div>
      </div>
    )
  }

  if (!me || me.role !== 'ADMIN') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <div className="bg-red-50 p-8 rounded-2xl border border-red-100">
          <AlertCircle className="h-16 w-16 text-red-500 mb-6 mx-auto" />
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Acceso Denegado</h1>
          <p className="text-gray-600 mb-6">No tienes permisos para acceder al panel de administración.</p>
          <Link href="/">
            <Button className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700">
              Volver al Inicio
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  const getChange = (current: number, previous: number) => {
    if (previous === 0) return current > 0 ? 100 : 0
    return ((current - previous) / previous) * 100
  }

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <motion.div 
        className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-purple-900 to-slate-800 rounded-3xl p-8 border border-purple-500/20 shadow-2xl"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 via-purple-600/10 to-pink-600/10"></div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-purple-500/20 to-transparent rounded-full -translate-y-48 translate-x-48 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-gradient-to-tr from-blue-500/20 to-transparent rounded-full translate-y-48 -translate-x-48 blur-3xl"></div>
        
        <div className="relative z-10">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div>
              <motion.div
                className="flex items-center gap-4 mb-4"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
              >
                <div className="p-3 bg-gradient-to-r from-orange-400 to-red-500 rounded-2xl shadow-xl">
                  <Activity className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h1 className="text-4xl font-bold bg-gradient-to-r from-white via-blue-100 to-purple-100 bg-clip-text text-transparent">
                    Dashboard Fonmania
                  </h1>
                  <p className="text-purple-200 text-lg font-medium">Panel de Control Administrativo</p>
                </div>
              </motion.div>
              
              <motion.div 
                className="flex items-center gap-6 text-sm"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
              >
                <div className="flex items-center gap-2 px-4 py-2 bg-white/10 rounded-full backdrop-blur-sm">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="text-white font-medium">Sistema Activo</span>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 bg-white/10 rounded-full backdrop-blur-sm">
                  <Clock className="w-4 h-4 text-blue-300" />
                  <span className="text-white">{new Date().toLocaleDateString('es-PE')}</span>
                </div>
              </motion.div>
            </div>
            
            <motion.div 
              className="flex items-center gap-3"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              <Button variant="outline" className="rounded-xl border-white/20 text-white hover:bg-white/10 backdrop-blur-sm">
                <Calendar className="w-4 h-4 mr-2" />
                Hoy
              </Button>
              <Button variant="outline" className="rounded-xl border-white/20 text-white hover:bg-white/10 backdrop-blur-sm">
                <Download className="w-4 h-4 mr-2" />
                Exportar
              </Button>
              <Button 
                onClick={loadSummary} 
                className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Actualizar
              </Button>
            </motion.div>
          </div>
        </div>
      </motion.div>

      {err && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-red-500" />
            <p className="text-red-700 font-medium">{err}</p>
          </div>
        </div>
      )}

      {/* Stats Grid */}
      {summary ? (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6"
        >
          <StatCard title="Ingresos Totales" value={summary.ingresos} change={getChange(summary.ingresos, summary.ingresosAnterior)} icon={DollarSign} formatAsCurrency />
          <StatCard title="Pedidos" value={summary.pedidos} change={getChange(summary.pedidos, summary.pedidosAnterior)} icon={ShoppingCart} />
          <StatCard title="Nuevos Clientes" value={summary.nuevosClientes} change={getChange(summary.nuevosClientes, summary.clientesAnterior)} icon={Users} />
          <StatCard title="Artículos Vendidos" value={summary.productosVendidos} change={getChange(summary.productosVendidos, summary.productosAnterior)} icon={Package} />
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 bg-gradient-to-br from-gray-100 to-gray-200 rounded-2xl animate-pulse"></div>
          ))}
        </div>
      )}

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {summary ? (
          <>
            <VentasChart data={summary.ventasPorDia} />
            <PedidosRecientes data={summary.pedidosRecientes} />
          </>
        ) : (
          <>
            <div className="col-span-1 lg:col-span-2 h-96 bg-gradient-to-br from-gray-100 to-gray-200 rounded-2xl animate-pulse"></div>
            <div className="col-span-1 lg:col-span-1 h-96 bg-gradient-to-br from-gray-100 to-gray-200 rounded-2xl animate-pulse"></div>
          </>
        )}
      </div>

      {/* Quick Actions */}
      <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-2xl p-6 border border-indigo-100">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Acciones Rápidas</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link href="/admin/products">
            <Button variant="outline" className="w-full justify-start h-auto p-4 rounded-xl border-gray-200 hover:bg-white hover:shadow-md transition-all">
              <Package className="w-5 h-5 mr-3 text-indigo-600" />
              <div className="text-left">
                <div className="font-medium">Gestionar Productos</div>
                <div className="text-sm text-gray-500">Agregar, editar inventario</div>
              </div>
            </Button>
          </Link>
          <Link href="/admin/orders">
            <Button variant="outline" className="w-full justify-start h-auto p-4 rounded-xl border-gray-200 hover:bg-white hover:shadow-md transition-all">
              <ShoppingCart className="w-5 h-5 mr-3 text-green-600" />
              <div className="text-left">
                <div className="font-medium">Ver Pedidos</div>
                <div className="text-sm text-gray-500">Gestionar órdenes</div>
              </div>
            </Button>
          </Link>
          <Link href="/admin/customers">
            <Button variant="outline" className="w-full justify-start h-auto p-4 rounded-xl border-gray-200 hover:bg-white hover:shadow-md transition-all">
              <Users className="w-5 h-5 mr-3 text-purple-600" />
              <div className="text-left">
                <div className="font-medium">Clientes</div>
                <div className="text-sm text-gray-500">Base de usuarios</div>
              </div>
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
