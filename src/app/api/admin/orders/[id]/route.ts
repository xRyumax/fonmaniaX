import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient, EstadoVenta } from '@prisma/client'
import { requireAdmin } from '@/lib/server/auth'

const prisma = new PrismaClient()
//error a la hora de buildear { params: { id: string } } se compara con la version next 15 promise<any> por eso se rompe
export async function GET(req: NextRequest, { params }: any) {
  try {
    const payload = requireAdmin(req)
    if (!payload) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    const id = params.id
    if (!id) return NextResponse.json({ error: 'ID requerido' }, { status: 400 })

    const venta = await prisma.venta.findUnique({
      where: { id },
      select: {
        id: true,
        creadoEn: true,
        estado: true,
        metodoPago: true,
        montoTotal: true,
        esOnline: true,
        cliente: { select: { id: true, nombre: true, email: true, dni: true } },
        vendedor: { select: { id: true, nombre: true } },
        direccionEnvio: { select: { id: true, alias: true, direccion: true, referencia: true } },
        items: {
          select: {
            id: true,
            cantidad: true,
            precioUnitario: true,
            descuento: true,
            producto: { select: { id: true, nombre: true, marca: true, imagenes: true } },
          },
          orderBy: { id: 'asc' },
        },
      },
    })

    if (!venta) return NextResponse.json({ error: 'Pedido no encontrado' }, { status: 404 })

    const items = venta.items.map((it) => ({
      id: it.id,
      cantidad: it.cantidad,
      precioUnitario: Number(it.precioUnitario),
      descuento: Number(it.descuento),
      producto: {
        id: it.producto.id,
        nombre: it.producto.nombre,
        marca: it.producto.marca,
        imagen: it.producto.imagenes?.[0] || null,
      },
      subtotal: Number(it.precioUnitario) * it.cantidad - Number(it.descuento),
    }))

    return NextResponse.json({
      id: venta.id,
      creadoEn: venta.creadoEn,
      estado: venta.estado,
      metodoPago: venta.metodoPago,
      esOnline: venta.esOnline,
      montoTotal: Number(venta.montoTotal),
      cliente: venta.cliente,
      vendedor: venta.vendedor,
      direccionEnvio: venta.direccionEnvio,
      items,
      subtotal: items.reduce((acc, it) => acc + it.subtotal, 0),
    })
  } catch (e) {
    console.error('GET /api/admin/orders/[id] error', e)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest, { params }: any) {
  try {
    const payload = requireAdmin(req)
    if (!payload) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    const id = params.id
    if (!id) return NextResponse.json({ error: 'ID requerido' }, { status: 400 })

    const body = await req.json().catch(() => ({}))
    const estado = body?.estado as keyof typeof EstadoVenta | undefined
    if (!estado || !(estado in EstadoVenta)) {
      return NextResponse.json({ error: 'Estado inválido' }, { status: 400 })
    }

    const updated = await prisma.venta.update({
      where: { id },
      data: { estado },
      select: { id: true, estado: true },
    })

    return NextResponse.json({ id: updated.id, estado: updated.estado })
  } catch (e) {
    console.error('PATCH /api/admin/orders/[id] error', e)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
