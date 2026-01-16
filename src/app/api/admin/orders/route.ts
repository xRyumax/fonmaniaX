import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient, EstadoVenta } from '@prisma/client'
import { requireAdmin } from '@/lib/server/auth'

const prisma = new PrismaClient()

export async function GET(req: NextRequest) {
  try {
    const payload = requireAdmin(req)
    if (!payload) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

    const { searchParams } = new URL(req.url)
    const q = searchParams.get('q')?.trim()
    const status = searchParams.get('status') as keyof typeof EstadoVenta | null
    const from = searchParams.get('from') ? new Date(searchParams.get('from')!) : null
    const to = searchParams.get('to') ? new Date(searchParams.get('to')!) : null
    const take = Math.min(parseInt(searchParams.get('take') || '20', 10), 100)
    const skip = Math.max(parseInt(searchParams.get('skip') || '0', 10), 0)

    const where: any = {}
    if (status && EstadoVenta[status] !== undefined) {
      where.estado = status
    }
    if (from || to) {
      where.creadoEn = {}
      if (from) where.creadoEn.gte = from
      if (to) where.creadoEn.lte = to
    }
    if (q) {
      where.OR = [
        { cliente: { nombre: { contains: q, mode: 'insensitive' } } },
        { cliente: { email: { contains: q, mode: 'insensitive' } } },
        { vendedor: { nombre: { contains: q, mode: 'insensitive' } } },
        { id: { contains: q, mode: 'insensitive' } },
      ]
    }

    const [rows, total] = await Promise.all([
      prisma.venta.findMany({
        where,
        select: {
          id: true,
          creadoEn: true,
          estado: true,
          montoTotal: true,
          esOnline: true,
          cliente: { select: { id: true, nombre: true, email: true } },
          vendedor: { select: { id: true, nombre: true } },
          items: { select: { cantidad: true } },
        },
        orderBy: { creadoEn: 'desc' },
        skip,
        take,
      }),
      prisma.venta.count({ where }),
    ])

    const items = rows.map((r) => ({
      id: r.id,
      creadoEn: r.creadoEn,
      estado: r.estado,
      montoTotal: Number(r.montoTotal),
      esOnline: r.esOnline,
      cliente: r.cliente,
      vendedor: r.vendedor,
      totalItems: r.items.reduce((acc, it) => acc + it.cantidad, 0),
    }))

    return NextResponse.json({ total, skip, take, items })
  } catch (e) {
    console.error('GET /api/admin/orders error', e)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
