import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient, TipoProducto } from '@prisma/client'
import { requireAdmin } from '@/lib/server/auth'

const prisma = new PrismaClient()
//error a la hora de buildear { params: { id: string } } se compara con la version next 15 promise<any> por eso se rompe
export async function GET(req: NextRequest, { params }: any) {
  try {
    const payload = requireAdmin(req)
    if (!payload) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    const id = params.id
    const p = await prisma.producto.findUnique({
      where: { id },
      select: {
        id: true,
        codigoModelo: true,
        nombre: true,
        marca: true,
        precio: true,
        tipo: true,
        descripcion: true,
        imagenes: true,
        sistema_operativo: true,
        ram: true,
        almacenamiento: true,
        bateria: true,
        camara: true,
        conectividad: true,
        compatible_con: true,
        color: true,
        material: true,
      },
    })
    if (!p) return NextResponse.json({ error: 'Producto no encontrado' }, { status: 404 })
    return NextResponse.json({ ...p, precio: Number(p.precio) })
  } catch (e) {
    console.error('GET /api/admin/products/[id] error', e)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
//error a la hora de buildear { params: { id: string } } se compara con la version next 15 promise<any> por eso se rompe
export async function PATCH(req: NextRequest, { params }: any) {
  try {
    const payload = requireAdmin(req)
    if (!payload) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    const id = params.id
    const body = await req.json().catch(() => ({}))

    const data: any = {}
    const allowed = [
      'codigoModelo','nombre','marca','precio','tipo','descripcion','imagenes',
      'sistema_operativo','ram','almacenamiento','bateria','camara','conectividad',
      'compatible_con','color','material'
    ] as const

    for (const key of allowed) {
      if (Object.prototype.hasOwnProperty.call(body, key)) {
        data[key] = body[key]
      }
    }
    if (data.tipo && !(data.tipo in TipoProducto)) {
      return NextResponse.json({ error: 'Tipo inválido' }, { status: 400 })
    }
    if (Object.prototype.hasOwnProperty.call(data, 'imagenes')) {
      data.imagenes = Array.isArray(data.imagenes) ? data.imagenes : []
    }

    const updated = await prisma.producto.update({ where: { id }, data, select: { id: true } })
    return NextResponse.json({ id: updated.id })
  } catch (e) {
    console.error('PATCH /api/admin/products/[id] error', e)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
//error a la hora de buildear { params: { id: string } } se compara con la version next 15 promise<any> por eso se rompe
export async function DELETE(req: NextRequest, { params }: any) {
  try {
    const payload = requireAdmin(req)
    if (!payload) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    const id = params.id
    // Primero, validar si tiene ventas asociadas. Si las hay, no permitimos borrar para preservar histórico.
    const ventas = await prisma.itemVenta.count({ where: { productoId: id } })
    if (ventas > 0) {
      return NextResponse.json({ error: 'No se puede eliminar: el producto tiene ventas registradas' }, { status: 409 })
    }

    // Eliminar referencias seguras antes de borrar el producto
    await prisma.$transaction([
      prisma.inventario.deleteMany({ where: { productoId: id } }),
      prisma.carritoItem.deleteMany({ where: { productoId: id } }),
      prisma.favorito.deleteMany({ where: { productoId: id } }),
    ])

    // Finalmente eliminar el producto
    await prisma.producto.delete({ where: { id } })
    return NextResponse.json({ ok: true })
  } catch (e) {
    console.error('DELETE /api/admin/products/[id] error', e)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
