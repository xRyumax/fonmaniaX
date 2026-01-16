import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()
//error a la hora de buildear { params: { id: string } } se compara con la version next 15 promise<any> por eso se rompe
export async function GET(req: NextRequest, { params }: any) {
  try {
    const venta = await prisma.venta.findUnique({
      where: { id: params.id },
      select: {
        id: true,
        creadoEn: true,
        estado: true,
        montoTotal: true,
        direccionEnvio: {
          select: {
            alias: true,
            direccion: true
          }
        },
        items: {
          select: {
            cantidad: true,
            precioUnitario: true,
            producto: {
              select: {
                nombre: true,
                imagenes: true
              }
            }
          }
        }
      }
    })

    if (!venta) {
      return NextResponse.json({ error: 'Pedido no encontrado' }, { status: 404 })
    }

    return NextResponse.json({
      id: venta.id,
      total: Number(venta.montoTotal),
      estado: venta.estado,
      creadoEn: venta.creadoEn,
      items: venta.items.map(item => ({
        nombre: item.producto.nombre,
        cantidad: item.cantidad,
        precio: Number(item.precioUnitario),
        imagen: item.producto.imagenes?.[0]
      })),
      direccion: venta.direccionEnvio
    })

  } catch (e: any) {
    console.error('GET /api/orders/[id]/public error:', e)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
