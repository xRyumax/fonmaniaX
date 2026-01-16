import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin } from '@/lib/server/auth'

// GET /api/admin/banners/[id] - Obtener banner por ID
//error a la hora de buildear { params: { id: string } } se compara con la version next 15 promise<any> por eso se rompe
export async function GET(req: NextRequest,  { params }: any) {
  try {
    await requireAdmin(req)

    const banner = await prisma.banner.findUnique({
      where: { id: params.id }
    })

    if (!banner) {
      return NextResponse.json(
        { error: 'Banner no encontrado' },
        { status: 404 }
      )
    }

    return NextResponse.json(banner)
  } catch (error: any) {
    console.error('Error fetching banner:', error)
    return NextResponse.json(
      { error: error.message || 'Error al obtener banner' },
      { status: error.status || 500 }
    )
  }
}

// PATCH /api/admin/banners/[id] - Actualizar banner
//error a la hora de buildear { params: { id: string } } se compara con la version next 15 promise<any> por eso se rompe
export async function PATCH(  req: NextRequest,  { params }: any) {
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

    const banner = await prisma.banner.update({
      where: { id: params.id },
      data: {
        ...(titulo !== undefined && { titulo }),
        ...(descripcion !== undefined && { descripcion }),
        ...(imagen !== undefined && { imagen }),
        ...(enlace !== undefined && { enlace }),
        ...(orden !== undefined && { orden }),
        ...(activo !== undefined && { activo }),
        ...(fechaInicio !== undefined && { 
          fechaInicio: fechaInicio ? new Date(fechaInicio) : null 
        }),
        ...(fechaFin !== undefined && { 
          fechaFin: fechaFin ? new Date(fechaFin) : null 
        })
      }
    })

    return NextResponse.json(banner)
  } catch (error: any) {
    console.error('Error updating banner:', error)
    return NextResponse.json(
      { error: error.message || 'Error al actualizar banner' },
      { status: error.status || 500 }
    )
  }
}

// DELETE /api/admin/banners/[id] - Eliminar banner
//error a la hora de buildear { params: { id: string } } se compara con la version next 15 promise<any> por eso se rompe
export async function DELETE(  req: NextRequest,  { params }: any
) {
  try {
    await requireAdmin(req)

    await prisma.banner.delete({
      where: { id: params.id }
    })

    return NextResponse.json({ message: 'Banner eliminado exitosamente' })
  } catch (error: any) {
    console.error('Error deleting banner:', error)
    return NextResponse.json(
      { error: error.message || 'Error al eliminar banner' },
      { status: error.status || 500 }
    )
  }
}
