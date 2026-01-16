import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/server/auth'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  try {
    const payload = requireAdmin(req)
    if (!payload) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

    const { searchParams } = new URL(req.url)
    const q = searchParams.get('q')?.trim() || ''
    const from = searchParams.get('from') ? new Date(searchParams.get('from')!) : null
    const to = searchParams.get('to') ? new Date(searchParams.get('to')!) : null
    const take = Math.min(parseInt(searchParams.get('take') || '20', 10), 100)
    const skip = Math.max(parseInt(searchParams.get('skip') || '0', 10), 0)

    const where: any = {}
    if (q) {
      where.OR = [
        { nombre: { contains: q, mode: 'insensitive' } },
        { email: { contains: q, mode: 'insensitive' } },
        { dni: { contains: q, mode: 'insensitive' } },
      ]
    }
    if (from || to) {
      where.creadoEn = {}
      if (from) where.creadoEn.gte = from
      if (to) where.creadoEn.lte = to
    }

    const [rows, total] = await Promise.all([
      prisma.cliente.findMany({
        where,
        select: {
          id: true,
          nombre: true,
          email: true,
          dni: true,
          creadoEn: true,
          _count: { select: { ventas: true } },
        },
        orderBy: { creadoEn: 'desc' },
        skip,
        take,
      }),
      prisma.cliente.count({ where }),
    ])

    // Demo fallback
    const url = new URL(req.url)
    const allowDemo = (process.env.NODE_ENV !== 'production') || process.env.DEMO_MODE === 'true' || url.searchParams.get('demo') === '1'
    if (allowDemo && total === 0) {
      const demoItems = Array.from({ length: 12 }).map((_, i) => ({
        id: `demo-cliente-${i + 1}`,
        nombre: `Cliente Demo ${i + 1}`,
        email: `cliente${i + 1}@demo.com`,
        dni: `DNI${10000000 + i}`,
        creadoEn: new Date(Date.now() - i * 86400000),
        ventasCount: Math.floor(Math.random() * 6),
      }))
      return NextResponse.json({ total: demoItems.length, skip, take, items: demoItems })
    }

    const items = rows.map((r) => ({
      id: r.id,
      nombre: r.nombre,
      email: r.email,
      dni: r.dni,
      creadoEn: r.creadoEn,
      ventasCount: r._count.ventas,
    }))

    return NextResponse.json({ total, skip, take, items })
  } catch (e) {
    console.error('GET /api/admin/customers error', e)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
