import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET /api/banners - Obtener banners activos (público)
export async function GET() {
  try {
    const now = new Date()

    const banners = await prisma.banner.findMany({
      where: {
        activo: true,
        OR: [
          {
            AND: [
              { fechaInicio: { lte: now } },
              { fechaFin: { gte: now } }
            ]
          },
          {
            AND: [
              { fechaInicio: null },
              { fechaFin: null }
            ]
          },
          {
            AND: [
              { fechaInicio: { lte: now } },
              { fechaFin: null }
            ]
          }
        ]
      },
      orderBy: [
        { orden: 'asc' },
        { creadoEn: 'desc' }
      ],
      select: {
        id: true,
        titulo: true,
        descripcion: true,
        imagen: true,
        enlace: true,
        orden: true
      }
    })

    return NextResponse.json(banners)
  } catch (error: any) {
    console.error('Error fetching banners:', error)
    return NextResponse.json(
      { error: 'Error al obtener banners' },
      { status: 500 }
    )
  }
}
