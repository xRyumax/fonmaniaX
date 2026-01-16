import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin } from '@/lib/server/auth'

// GET /api/admin/banners - Listar todos los banners
export async function GET(req: NextRequest) {
  try {
    await requireAdmin(req)

    const { searchParams } = new URL(req.url)
    const activo = searchParams.get('activo')

    const where = activo !== null ? { activo: activo === 'true' } : {}

    const banners = await prisma.banner.findMany({
      where,
      orderBy: [
        { orden: 'asc' },
        { creadoEn: 'desc' }
      ]
    })

    return NextResponse.json(banners)
  } catch (error: any) {
    console.error('Error fetching banners:', error)
    return NextResponse.json(
      { error: error.message || 'Error al obtener banners' },
      { status: error.status || 500 }
    )
  }
}

// POST /api/admin/banners - Crear nuevo banner
export async function POST(req: NextRequest) {
  try {
    await requireAdmin(req)

    const body = await req.json()
    const {
      titulo,
      descripcion,
      imagen,
      enlace,
      orden,
      activo,
      fechaInicio,
      fechaFin
    } = body

    // Validaciones
    if (!titulo || !imagen) {
      return NextResponse.json(
        { error: 'Título e imagen son requeridos' },
        { status: 400 }
      )
    }

    const banner = await prisma.banner.create({
      data: {
        titulo,
        descripcion,
        imagen,
        enlace,
        orden: orden || 0,
        activo: activo !== undefined ? activo : true,
        fechaInicio: fechaInicio ? new Date(fechaInicio) : null,
        fechaFin: fechaFin ? new Date(fechaFin) : null
      }
    })

    return NextResponse.json(banner, { status: 201 })
  } catch (error: any) {
    console.error('Error creating banner:', error)
    return NextResponse.json(
      { error: error.message || 'Error al crear banner' },
      { status: error.status || 500 }
    )
  }
}
