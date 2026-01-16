import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { requireAdmin } from '@/lib/server/auth'

const prisma = new PrismaClient()

export async function GET(req: NextRequest) {
  try {
    const payload = requireAdmin(req)
    if (!payload) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

    const stores = await prisma.tienda.findMany({
      select: { id: true, nombre: true, direccion: true, telefono: true },
      orderBy: { nombre: 'asc' },
    })

    return NextResponse.json({ items: stores })
  } catch (e) {
    console.error('GET /api/admin/stores error', e)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
