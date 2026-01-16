import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { requireCustomer } from '@/lib/server/auth'

const prisma = new PrismaClient()
//error a la hora de buildear { params: { id: string } } se compara con la version next 15 promise<any> por eso se rompe
export async function GET(req: NextRequest, { params }: any) {
  try {
    const payload = requireCustomer(req)
    if (!payload) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

    const venta = await prisma.venta.findFirst({
      where: { id: params.id, clienteId: payload.userId },
      select: {
        id: true,
        creadoEn: true,
        estado: true,
        metodoPago: true,
        montoTotal: true,
        esOnline: true,
        tienda: { select: { id: true, nombre: true } },
        direccionEnvio: { select: { id: true, alias: true, direccion: true, referencia: true } },
        items: {
          select: {
            id: true,
            cantidad: true,
            precioUnitario: true,
            descuento: true,
            producto: { select: { id: true, nombre: true, imagenes: true, marca: true } },
          },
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
      subtotal: it.cantidad * Number(it.precioUnitario) - Number(it.descuento),
    }))

    return NextResponse.json({
      id: venta.id,
      creadoEn: venta.creadoEn,
      estado: venta.estado,
      metodoPago: venta.metodoPago,
      montoTotal: Number(venta.montoTotal),
      esOnline: venta.esOnline,
      tienda: venta.tienda,
      direccionEnvio: venta.direccionEnvio,
      items,
    })
  } catch (e) {
    console.error('GET /api/account/orders/[id] error', e)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
