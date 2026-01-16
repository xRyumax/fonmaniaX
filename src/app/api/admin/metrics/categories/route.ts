import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient, EstadoVenta, TipoProducto } from '@prisma/client'
import { requireAdmin } from '@/lib/server/auth'
import { parseRange } from '@/lib/server/dateRange'

const prisma = new PrismaClient()

export async function GET(req: NextRequest) {
  try {
    const payload = requireAdmin(req)
    if (!payload) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

    const { searchParams } = new URL(req.url)
    const range = searchParams.get('range') || undefined
    const { from, to } = parseRange(range)

    // Obtener items vendidos en el rango con su producto (para conocer la categoría)
    const items = await prisma.itemVenta.findMany({
      where: {
        venta: { creadoEn: { gte: from, lte: to }, estado: EstadoVenta.COMPLETADA },
      },
      select: {
        cantidad: true,
        precioUnitario: true,
        producto: { select: { tipo: true } },
      },
    })

    const totals: Record<string, number> = { CELULAR: 0, ACCESORIO: 0 }

    for (const it of items) {
      const cat = it.producto?.tipo || 'ACCESORIO'
      const amount = Number(it.precioUnitario) * it.cantidad
      totals[cat] = (totals[cat] || 0) + amount
    }

    const data = [
      { category: 'CELULAR', total: totals['CELULAR'] || 0 },
      { category: 'ACCESORIO', total: totals['ACCESORIO'] || 0 },
    ]

    return NextResponse.json({ from, to, data })
  } catch (e) {
    console.error('GET /api/admin/metrics/categories error', e)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
