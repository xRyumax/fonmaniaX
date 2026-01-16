import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/server/auth'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  try {
    const payload = requireAdmin(req)
    if (!payload) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

    const tienda = await prisma.tienda.findFirst({
      select: {
        id: true,
        nombre: true,
        direccion: true,
        telefono: true,
        horario: true,
        ubicacion_gps: true,
        creadoEn: true,
      },
      orderBy: { creadoEn: 'asc' },
    })

    if (!tienda) {
      const url = new URL(req.url)
      const allowDemo = (process.env.NODE_ENV !== 'production') || process.env.DEMO_MODE === 'true' || url.searchParams.get('demo') === '1'
      if (allowDemo) {
        return NextResponse.json({
          id: 'demo-tienda',
          nombre: 'Tienda Demo',
          direccion: 'Av. Principal 123, Lima',
          telefono: '999-999-999',
          horario: 'Lun-Sab 9:00 - 20:00',
          ubicacion_gps: '-12.0464,-77.0428',
          creadoEn: new Date().toISOString(),
        })
      }
      return NextResponse.json({ error: 'No hay tienda configurada' }, { status: 404 })
    }

    return NextResponse.json(tienda)
  } catch (e) {
    console.error('GET /api/admin/settings error', e)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}

export async function PUT(req: NextRequest) {
  try {
    const payload = requireAdmin(req)
    if (!payload) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

    const body = await req.json()
    const data: any = {}
    if (typeof body.nombre === 'string') data.nombre = body.nombre
    if (typeof body.direccion === 'string') data.direccion = body.direccion
    if (typeof body.telefono === 'string') data.telefono = body.telefono
    if (typeof body.horario === 'string' || body.horario === null) data.horario = body.horario
    if (typeof body.ubicacion_gps === 'string' || body.ubicacion_gps === null) data.ubicacion_gps = body.ubicacion_gps

    // Upsert first tienda
    const existing = await prisma.tienda.findFirst({ orderBy: { creadoEn: 'asc' } })
    let saved
    if (existing) {
      saved = await prisma.tienda.update({ where: { id: existing.id }, data })
    } else {
      // Require mandatory fields for create
      if (!data.nombre || !data.direccion || !data.telefono) {
        return NextResponse.json({ error: 'Faltan campos obligatorios para crear tienda' }, { status: 400 })
      }
      saved = await prisma.tienda.create({ data: { ...data } })
    }

    return NextResponse.json(saved)
  } catch (e) {
    console.error('PUT /api/admin/settings error', e)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
