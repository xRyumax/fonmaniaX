import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { requireCustomer } from '@/lib/server/auth'

const prisma = new PrismaClient()

export async function PATCH(req: NextRequest, { params }: any) {
  try {
    const payload = requireCustomer(req)
    if (!payload) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

    const body = await req.json().catch(() => ({}))
    const data: any = {}
    if (typeof body?.alias === 'string') data.alias = body.alias
    if (typeof body?.direccion === 'string') data.direccion = body.direccion
    if (typeof body?.referencia === 'string' || body?.referencia === null) data.referencia = body.referencia

    if (Object.keys(data).length === 0) return NextResponse.json({ error: 'Nada que actualizar' }, { status: 400 })

    const upd = await prisma.direccionCliente.updateMany({
      where: { id: params.id, clienteId: payload.userId },
      data,
    })
    if (upd.count === 0) return NextResponse.json({ error: 'No encontrado' }, { status: 404 })
    return NextResponse.json({ ok: true })
  } catch (e) {
    console.error('PATCH /api/account/addresses/[id] error', e)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest, { params }:any ) {
  try {
    const payload = requireCustomer(req)
    if (!payload) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

    try {
      const del = await prisma.direccionCliente.deleteMany({ where: { id: params.id, clienteId: payload.userId } })
      if (del.count === 0) return NextResponse.json({ error: 'No encontrado' }, { status: 404 })
      return NextResponse.json({ ok: true })
    } catch (e: any) {
      if (e?.code === 'P2003') {
        return NextResponse.json({ error: 'No se puede eliminar: dirección usada en pedidos' }, { status: 409 })
      }
      throw e
    }
  } catch (e) {
    console.error('DELETE /api/account/addresses/[id] error', e)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
