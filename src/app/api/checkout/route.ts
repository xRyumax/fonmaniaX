import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const {
      items,
      customerInfo,
      shippingAddress,
      paymentMethod,
      total,
      isOnline = true
    } = body

    // Validaciones básicas
    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: 'Items requeridos' }, { status: 400 })
    }

    if (!customerInfo?.nombre || !customerInfo?.email) {
      return NextResponse.json({ error: 'Información del cliente requerida' }, { status: 400 })
    }

    if (!total || total <= 0) {
      return NextResponse.json({ error: 'Total inválido' }, { status: 400 })
    }

    // 1. Buscar o crear cliente
    let cliente = await prisma.cliente.findUnique({
      where: { email: customerInfo.email }
    })

    if (!cliente) {
      // Crear nuevo cliente
      cliente = await prisma.cliente.create({
        data: {
          nombre: customerInfo.nombre,
          email: customerInfo.email,
          dni: customerInfo.dni || `TEMP-${Date.now()}`,
          hashPassword: 'GUEST', // Cliente invitado
        }
      })

      // Crear teléfono si se proporciona
      if (customerInfo.telefono) {
        await prisma.clienteTelefono.create({
          data: {
            numero: customerInfo.telefono,
            tipo: 'CELULAR',
            clienteId: cliente.id
          }
        })
      }
    }

    // 2. Crear dirección de envío si se proporciona
    let direccionEnvioId: string | null = null
    if (shippingAddress?.direccion) {
      const direccion = await prisma.direccionCliente.create({
        data: {
          alias: shippingAddress.alias || 'Principal',
          direccion: shippingAddress.direccion,
          referencia: shippingAddress.referencia || null,
          clienteId: cliente.id
        }
      })
      direccionEnvioId = direccion.id
    }

    // 3. Obtener tienda por defecto (primera disponible)
    let tienda = await prisma.tienda.findFirst()
    if (!tienda) {
      // Crear tienda por defecto si no existe
      tienda = await prisma.tienda.create({
        data: {
          nombre: 'Fonmania Principal',
          direccion: 'Lima, Perú',
          telefono: '14155238886'
        }
      })
    }

    // 4. Obtener o crear vendedor por defecto
    let vendedor = await prisma.usuario.findFirst({
      where: { tiendaId: tienda.id }
    })

    if (!vendedor) {
      // Crear vendedor por defecto
      vendedor = await prisma.usuario.create({
        data: {
          nombre: 'Sistema Online',
          email: 'sistema@fonmania.com',
          hashPassword: 'SYSTEM',
          rol: 'VENDEDOR',
          tiendaId: tienda.id
        }
      })
    }

    // 5. Validar stock de productos
    for (const item of items) {
      const inventario = await prisma.inventario.findFirst({
        where: {
          productoId: item.id,
          tiendaId: tienda.id
        }
      })

      if (!inventario || inventario.cantidad < item.quantity) {
        return NextResponse.json({
          error: `Stock insuficiente para ${item.nombre}`,
          productId: item.id
        }, { status: 400 })
      }
    }

    // 6. Crear la venta
    const venta = await prisma.venta.create({
      data: {
        montoTotal: total,
        estado: 'PENDIENTE',
        metodoPago: paymentMethod || 'TARJETA',
        clienteId: cliente.id,
        vendedorId: vendedor.id,
        tiendaId: tienda.id,
        direccionEnvioId,
        esOnline: isOnline,
        items: {
          create: items.map((item: any) => ({
            cantidad: item.quantity,
            precioUnitario: item.precio,
            descuento: 0,
            productoId: item.id
          }))
        }
      },
      include: {
        items: {
          include: {
            producto: {
              select: {
                id: true,
                nombre: true,
                imagenes: true
              }
            }
          }
        },
        direccionEnvio: true
      }
    })

    // 7. Actualizar inventario (descontar stock)
    for (const item of items) {
      await prisma.inventario.updateMany({
        where: {
          productoId: item.id,
          tiendaId: tienda.id
        },
        data: {
          cantidad: {
            decrement: item.quantity
          }
        }
      })
    }

    return NextResponse.json({
      success: true,
      orderId: venta.id,
      order: {
        id: venta.id,
        total: Number(venta.montoTotal),
        estado: venta.estado,
        creadoEn: venta.creadoEn,
        items: venta.items.map(i => ({
          nombre: i.producto.nombre,
          cantidad: i.cantidad,
          precio: Number(i.precioUnitario),
          imagen: i.producto.imagenes?.[0]
        })),
        direccion: venta.direccionEnvio ? {
          alias: venta.direccionEnvio.alias,
          direccion: venta.direccionEnvio.direccion
        } : null
      }
    })

  } catch (e: any) {
    console.error('POST /api/checkout error:', e)
    return NextResponse.json({
      error: 'Error al procesar el pedido',
      details: e.message
    }, { status: 500 })
  }
}
