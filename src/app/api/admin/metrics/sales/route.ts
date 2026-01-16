import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient, EstadoVenta } from '@prisma/client'
import { requireAdmin } from '@/lib/server/auth'
import { parseRange } from '@/lib/server/dateRange'

const prisma = new PrismaClient()

type Granularity = 'daily' | 'weekly' | 'monthly'

function fmtYYYYMMDD(d: Date) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function startOfWeek(date: Date) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
  const day = d.getUTCDay() || 7 // 1..7, Monday=1
  if (day !== 1) d.setUTCDate(d.getUTCDate() - (day - 1))
  d.setUTCHours(0, 0, 0, 0)
  return d
}

export async function GET(req: NextRequest) {
  try {
    const payload = requireAdmin(req)
    if (!payload) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

    const { searchParams } = new URL(req.url)
    const range = searchParams.get('range') || undefined
    const granularity = (searchParams.get('granularity') as Granularity) || 'daily'
    const { from, to } = parseRange(range)

    const ventas = await prisma.venta.findMany({
      where: {
        creadoEn: { gte: from, lte: to },
        estado: EstadoVenta.COMPLETADA,
      },
      select: { creadoEn: true, montoTotal: true },
      orderBy: { creadoEn: 'asc' },
    })

    const map = new Map<string, number>()

    for (const v of ventas) {
      const created = new Date(v.creadoEn)
      let key: string
      if (granularity === 'daily') {
        key = fmtYYYYMMDD(created)
      } else if (granularity === 'weekly') {
        key = fmtYYYYMMDD(startOfWeek(created))
      } else {
        const y = created.getFullYear()
        const m = String(created.getMonth() + 1).padStart(2, '0')
        key = `${y}-${m}`
      }
      const prev = map.get(key) || 0
      map.set(key, prev + Number(v.montoTotal))
    }

    const data = Array.from(map.entries())
      .map(([key, total]) => ({ key, total }))
      .sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0))

    return NextResponse.json({ granularity, from, to, data })
  } catch (e) {
    console.error('GET /api/admin/metrics/sales error', e)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
