import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { requireAdmin } from '@/lib/server/auth'

const prisma = new PrismaClient()

export async function GET(req: NextRequest, { params }: any) {
  try {
    const payload = requireAdmin(req)
    if (!payload) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    const id = params.id

    const items = await prisma.inventario.findMany({
      where: { productoId: id },
      select: {
        tiendaId: true,
        cantidad: true,
        stockMinimo: true,
        tienda: { select: { id: true, nombre: true, direccion: true } },
      },
      orderBy: { tiendaId: 'asc' },
    })

    return NextResponse.json({ items })
  } catch (e) {
    console.error('GET /api/admin/products/[id]/inventory error', e)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}

export async function PUT(req: NextRequest, { params }: any) {
  try {
    const payload = requireAdmin(req)
    if (!payload) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    const id = params.id

    const body = await req.json().catch(() => ({}))
    const entries: Array<{ tiendaId: string; cantidad?: number; stockMinimo?: number }> = Array.isArray(body?.items)
      ? body.items
      : []

    await prisma.$transaction(async (tx) => {
      for (const it of entries) {
        if (!it?.tiendaId) continue
        await tx.inventario.upsert({
          where: { productoId_tiendaId: { productoId: id, tiendaId: it.tiendaId } },
          update: {
            cantidad: typeof it.cantidad === 'number' ? it.cantidad : undefined,
            stockMinimo: typeof it.stockMinimo === 'number' ? it.stockMinimo : undefined,
          },
          create: {
            productoId: id,
            tiendaId: it.tiendaId,
            cantidad: typeof it.cantidad === 'number' ? it.cantidad : 0,
            stockMinimo: typeof it.stockMinimo === 'number' ? it.stockMinimo : 5,
          },
        })
      }
    })

    return NextResponse.json({ ok: true })
  } catch (e) {
    console.error('PUT /api/admin/products/[id]/inventory error', e)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
