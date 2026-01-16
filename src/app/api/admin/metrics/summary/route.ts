import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient, EstadoVenta } from '@prisma/client'
import { requireAdmin } from '@/lib/server/auth'
import { parseRange } from '@/lib/server/dateRange'

const prisma = new PrismaClient()

function calculateChange(current: number, previous: number): number {
  if (previous === 0) {
    return current > 0 ? 100 : 0
  }
  const change = ((current - previous) / previous) * 100
  return Math.round(change * 100) / 100 // Redondear a 2 decimales
}

async function getMetricsForPeriod(from: Date, to: Date) {
  const [ingresos, pedidos, nuevosClientes, productosVendidos] = await Promise.all([
    prisma.venta.aggregate({
      _sum: { montoTotal: true },
      where: { creadoEn: { gte: from, lte: to }, estado: EstadoVenta.COMPLETADA },
    }),
    prisma.venta.count({ where: { creadoEn: { gte: from, lte: to } } }),
    prisma.cliente.count({ where: { creadoEn: { gte: from, lte: to } } }),
    prisma.itemVenta.aggregate({
      _sum: { cantidad: true },
      where: { venta: { creadoEn: { gte: from, lte: to } } },
    }),
  ])

  return {
    ingresos: Number(ingresos._sum.montoTotal || 0),
    pedidos: pedidos,
    nuevosClientes: nuevosClientes,
    productosVendidos: productosVendidos._sum.cantidad || 0,
  }
}

export async function GET(req: NextRequest) {
  try {
    const payload = requireAdmin(req)
    if (!payload) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const range = searchParams.get('range') || undefined
    const { from, to, prevFrom, prevTo } = parseRange(range)

    const [currentMetrics, prevMetrics, salesData, recentOrders] = await Promise.all([
      getMetricsForPeriod(from, to),
      getMetricsForPeriod(prevFrom, prevTo),
      prisma.venta.findMany({
        where: { creadoEn: { gte: from, lte: to }, estado: EstadoVenta.COMPLETADA },
        select: { creadoEn: true, montoTotal: true },
        orderBy: { creadoEn: 'asc' },
      }),
      prisma.venta.findMany({
        take: 5,
        orderBy: { creadoEn: 'desc' },
        include: { cliente: { select: { nombre: true, email: true } } },
      }),
    ])

    // Fallback de DEMO cuando no hay datos en la base
    const isDev = process.env.NODE_ENV !== 'production'
    const allowDemo = isDev || process.env.DEMO_MODE === 'true' || searchParams.get('demo') === '1'

    if (
      allowDemo &&
      salesData.length === 0 &&
      currentMetrics.ingresos === 0 &&
      currentMetrics.pedidos === 0 &&
      currentMetrics.nuevosClientes === 0 &&
      currentMetrics.productosVendidos === 0
    ) {
      const days = Math.max(1, Math.ceil((to.getTime() - from.getTime()) / (1000 * 60 * 60 * 24)) + 1)
      const ventasPorDiaMock: { dia: string; ventas: number }[] = []
      let totalIngresos = 0
      for (let i = 0; i < days; i++) {
        const d = new Date(from.getTime())
        d.setDate(d.getDate() + i)
        const dia = d.toISOString().split('T')[0]
        const ventas = Math.round(800 + Math.random() * 2200) // 800 .. 3000
        ventasPorDiaMock.push({ dia, ventas })
        totalIngresos += ventas
      }

      const pedidosRecientesMock = Array.from({ length: 5 }).map((_, idx) => {
        const d = new Date(to.getTime())
        d.setDate(d.getDate() - idx)
        return {
          id: `DEMO-${String(1000 + idx)}`,
          cliente: ['Luis Alvarez', 'María Gómez', 'Carlos Pérez', 'Ana Torres', 'Jorge Díaz'][idx] || 'Cliente Demo',
          total: Math.round(100 + Math.random() * 900),
          estado: ['COMPLETADO', 'PENDIENTE', 'COMPLETADO', 'COMPLETADO', 'CANCELADO'][idx] || 'COMPLETADO',
          fecha: d.toISOString(),
        }
      })

      return NextResponse.json({
        ingresos: totalIngresos,
        ingresosAnterior: Math.round(totalIngresos * 0.9),
        pedidos: 120,
        pedidosAnterior: 110,
        nuevosClientes: 25,
        clientesAnterior: 20,
        productosVendidos: 330,
        productosAnterior: 300,
        topProducto: { id: 'DEMO-P1', nombre: 'Cable USB-C Pro', cantidad: 42 },
        ventasPorDia: ventasPorDiaMock,
        topCategorias: [
          { nombre: 'Accesorios', cantidad: 120 },
          { nombre: 'Smartphones', cantidad: 80 },
          { nombre: 'Audio', cantidad: 55 },
        ],
        pedidosRecientes: pedidosRecientesMock,
      })
    }

    const ventasPorDiaMap = salesData.reduce((acc, venta) => {
      const date = venta.creadoEn.toISOString().split('T')[0]
      if (!acc[date]) acc[date] = 0
      acc[date] += Number(venta.montoTotal)
      return acc
    }, {} as Record<string, number>)

    const ventasPorDia = Object.entries(ventasPorDiaMap).map(([dia, total]) => ({
      dia,
      ventas: total,
    }))

    return NextResponse.json({
      ingresos: currentMetrics.ingresos,
      ingresosAnterior: prevMetrics.ingresos,
      pedidos: currentMetrics.pedidos,
      pedidosAnterior: prevMetrics.pedidos,
      nuevosClientes: currentMetrics.nuevosClientes,
      clientesAnterior: prevMetrics.nuevosClientes,
      productosVendidos: currentMetrics.productosVendidos,
      productosAnterior: prevMetrics.productosVendidos,
      topProducto: null,
      ventasPorDia,
      topCategorias: [],
      pedidosRecientes: recentOrders.map(o => ({
        id: o.id,
        cliente: o.cliente.nombre,
        total: Number(o.montoTotal),
        estado: o.estado === 'COMPLETADA' ? 'COMPLETADO' : (o.estado === 'CANCELADA' ? 'CANCELADO' : o.estado),
        fecha: o.creadoEn.toISOString(),
      })),
    })
  } catch (e) {
    console.error('GET /api/admin/metrics/summary error', e)
    if (e instanceof Error) {
        return NextResponse.json({ error: 'Error interno del servidor: ' + e.message }, { status: 500 })
    }
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
