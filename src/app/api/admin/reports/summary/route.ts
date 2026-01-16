import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/server/auth'
import { prisma } from '@/lib/prisma'

function startOfDay(d: Date) {
  const x = new Date(d)
  x.setHours(0, 0, 0, 0)
  return x
}
function endOfDay(d: Date) {
  const x = new Date(d)
  x.setHours(23, 59, 59, 999)
  return x
}

export async function GET(req: NextRequest) {
  try {
    const payload = requireAdmin(req)
    if (!payload) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

    const { searchParams } = new URL(req.url)
    const fromParam = searchParams.get('from')
    const toParam = searchParams.get('to')

    const now = new Date()
    const defaultFrom = new Date(now)
    defaultFrom.setDate(defaultFrom.getDate() - 29)

    const from = startOfDay(fromParam ? new Date(fromParam) : defaultFrom)
    const to = endOfDay(toParam ? new Date(toParam) : now)

    // Build where for ventas
    const whereVenta: any = { creadoEn: { gte: from, lte: to } }

    // Fetch ventas in range
    const ventas = await prisma.venta.findMany({
      where: whereVenta,
      select: { id: true, creadoEn: true, estado: true, montoTotal: true, clienteId: true },
      orderBy: { creadoEn: 'asc' },
    })

    const totalVentas = ventas.length
    const porEstado = {
      PENDIENTE: ventas.filter((v) => v.estado === 'PENDIENTE').length,
      COMPLETADA: ventas.filter((v) => v.estado === 'COMPLETADA').length,
      CANCELADA: ventas.filter((v) => v.estado === 'CANCELADA').length,
    }

    const ventasCompletadas = ventas.filter((v) => v.estado === 'COMPLETADA')
    const ingresosTotales = ventasCompletadas.reduce((acc, v) => acc + Number(v.montoTotal), 0)
    const pedidos = ventas.length
    const promedioTicket = pedidos > 0 ? ingresosTotales / pedidos : 0

    // Ventas por dia
    const dayCursor = new Date(from)
    const ventasPorDia: Array<{ dia: string; total: number; pedidos: number }> = []
    while (dayCursor <= to) {
      const dayKey = dayCursor.toISOString().slice(0, 10)
      const sameDay = ventas.filter((v) => v.creadoEn.toISOString().slice(0, 10) === dayKey)
      const totalDia = sameDay
        .filter((v) => v.estado === 'COMPLETADA')
        .reduce((acc, v) => acc + Number(v.montoTotal), 0)
      ventasPorDia.push({ dia: dayKey, total: totalDia, pedidos: sameDay.length })
      dayCursor.setDate(dayCursor.getDate() + 1)
    }

    // Top productos por cantidad vendida en ventas completadas
    const items = await prisma.itemVenta.findMany({
      where: { venta: { creadoEn: { gte: from, lte: to }, estado: 'COMPLETADA' } },
      select: { productoId: true, cantidad: true, producto: { select: { nombre: true, marca: true, codigoModelo: true } } },
    })
    const mapProd = new Map<string, { productoId: string; nombre: string; marca: string; codigo: string; cantidadVendida: number }>()
    for (const it of items) {
      const key = it.productoId
      const cur = mapProd.get(key) || {
        productoId: key,
        nombre: it.producto?.nombre || 'Producto',
        marca: it.producto?.marca || '-',
        codigo: it.producto?.codigoModelo || '-',
        cantidadVendida: 0,
      }
      cur.cantidadVendida += it.cantidad
      mapProd.set(key, cur)
    }
    const topProductos = Array.from(mapProd.values()).sort((a, b) => b.cantidadVendida - a.cantidadVendida).slice(0, 10)

    // Top clientes por gasto en ventas completadas
    const ventasCompDet = await prisma.venta.findMany({
      where: { creadoEn: { gte: from, lte: to }, estado: 'COMPLETADA' },
      select: { clienteId: true, montoTotal: true, cliente: { select: { nombre: true, email: true } } },
    })
    const mapCli = new Map<string, { clienteId: string; nombre: string; email: string; pedidos: number; totalGastado: number }>()
    for (const v of ventasCompDet) {
      const key = v.clienteId
      const cur = mapCli.get(key) || {
        clienteId: key,
        nombre: v.cliente?.nombre || 'Cliente',
        email: v.cliente?.email || '-',
        pedidos: 0,
        totalGastado: 0,
      }
      cur.pedidos += 1
      cur.totalGastado += Number(v.montoTotal)
      mapCli.set(key, cur)
    }
    const topClientes = Array.from(mapCli.values()).sort((a, b) => b.totalGastado - a.totalGastado).slice(0, 10)

    // Demo fallback
    const url = new URL(req.url)
    const allowDemo = (process.env.NODE_ENV !== 'production') || process.env.DEMO_MODE === 'true' || url.searchParams.get('demo') === '1'
    if (allowDemo && totalVentas === 0) {
      const days = Math.max(1, Math.round((to.getTime() - from.getTime()) / 86400000) + 1)
      const ventasPorDiaDemo = Array.from({ length: days }).map((_, i) => {
        const d = new Date(from)
        d.setDate(d.getDate() + i)
        const dia = d.toISOString().slice(0, 10)
        const pedidos = Math.floor(Math.random() * 10)
        const total = pedidos * (50 + Math.floor(Math.random() * 120))
        return { dia, total, pedidos }
      })
      const ingresosDemo = ventasPorDiaDemo.reduce((acc, r) => acc + r.total, 0)
      const pedidosDemo = ventasPorDiaDemo.reduce((acc, r) => acc + r.pedidos, 0)
      const topProductosDemo = Array.from({ length: 5 }).map((_, i) => ({
        productoId: `demo-prod-${i + 1}`,
        nombre: `Producto Demo ${i + 1}`,
        marca: ['Xiaomi', 'Samsung', 'Apple', 'Motorola', 'Nokia'][i % 5],
        codigo: `SKU-${1000 + i}`,
        cantidadVendida: 20 + Math.floor(Math.random() * 50),
      }))
      const topClientesDemo = Array.from({ length: 5 }).map((_, i) => ({
        clienteId: `demo-cli-${i + 1}`,
        nombre: `Cliente Demo ${i + 1}`,
        email: `cliente${i + 1}@demo.com`,
        pedidos: 1 + Math.floor(Math.random() * 6),
        totalGastado: 200 + Math.floor(Math.random() * 1200),
      }))

      return NextResponse.json({
        from: from.toISOString(),
        to: to.toISOString(),
        resumen: { ingresosTotales: ingresosDemo, pedidos: pedidosDemo, promedioTicket: pedidosDemo > 0 ? ingresosDemo / pedidosDemo : 0 },
        porEstado: { PENDIENTE: 0, COMPLETADA: pedidosDemo, CANCELADA: 0 },
        ventasPorDia: ventasPorDiaDemo,
        topProductos: topProductosDemo,
        topClientes: topClientesDemo,
      })
    }

    return NextResponse.json({
      from: from.toISOString(),
      to: to.toISOString(),
      resumen: { ingresosTotales, pedidos, promedioTicket },
      porEstado,
      ventasPorDia,
      topProductos,
      topClientes,
    })
  } catch (e) {
    console.error('GET /api/admin/reports/summary error', e)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
