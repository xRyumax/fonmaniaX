import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { requireAdmin } from '@/lib/server/auth'

const prisma = new PrismaClient()

type ImportEntry = {
  productoId?: string
  codigoModelo?: string
  tiendaId: string
  cantidad?: number
  stockMinimo?: number
}

type ImportBody = {
  items: ImportEntry[]
  dryRun?: boolean
}

export async function POST(req: NextRequest) {
  try {
    const payload = requireAdmin(req)
    if (!payload) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

    const body = (await req.json()) as ImportBody
    if (!body || !Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json({ error: 'Se requiere items[] con registros' }, { status: 400 })
    }

    // Pre-cargar tiendas válidas para validar tiendaId
    const tiendas = await prisma.tienda.findMany({ select: { id: true } })
    const tiendaSet = new Set(tiendas.map(t => t.id))

    // Normalizar entradas: resolver productoId por codigoModelo si es necesario
    const result: Array<{ tiendaId: string; productoId: string; cantidad: number; stockMinimo: number } | { error: string; index: number; entry: ImportEntry }> = []

    for (let idx = 0; idx < body.items.length; idx++) {
      const entry = body.items[idx]
      try {
        let productoId = entry.productoId?.trim()
        if (!productoId && entry.codigoModelo) {
          const p = await prisma.producto.findUnique({ where: { codigoModelo: entry.codigoModelo.trim() }, select: { id: true } })
          if (!p) throw new Error(`codigoModelo no encontrado: ${entry.codigoModelo}`)
          productoId = p.id
        }
        if (!productoId) throw new Error('Falta productoId o codigoModelo')
        if (!entry.tiendaId) throw new Error('Falta tiendaId')
        if (!tiendaSet.has(entry.tiendaId)) throw new Error(`tiendaId no existe: ${entry.tiendaId}`)

        const cantidad = typeof entry.cantidad === 'number' && Number.isFinite(entry.cantidad) ? Math.max(0, Math.floor(entry.cantidad)) : 0
        const stockMinimo = typeof entry.stockMinimo === 'number' && Number.isFinite(entry.stockMinimo) ? Math.max(0, Math.floor(entry.stockMinimo)) : 5

        result.push({ tiendaId: entry.tiendaId, productoId, cantidad, stockMinimo })
      } catch (e: any) {
        result.push({ error: e?.message || 'Entrada inválida', index: idx, entry })
      }
    }

    const errors = result.filter((r: any) => r.error) as Array<{ error: string; index: number; entry: ImportEntry }>
    const toUpsert = result.filter((r: any) => !('error' in r)) as Array<{ tiendaId: string; productoId: string; cantidad: number; stockMinimo: number }>

    if (body.dryRun) {
      return NextResponse.json({ ok: true, dryRun: true, total: body.items.length, validos: toUpsert.length, errores: errors })
    }

    // Ejecutar upserts en transacción
    await prisma.$transaction(async (tx) => {
      for (const it of toUpsert) {
        await tx.inventario.upsert({
          where: { productoId_tiendaId: { productoId: it.productoId, tiendaId: it.tiendaId } },
          update: { cantidad: it.cantidad, stockMinimo: it.stockMinimo },
          create: { productoId: it.productoId, tiendaId: it.tiendaId, cantidad: it.cantidad, stockMinimo: it.stockMinimo },
        })
      }
    })

    return NextResponse.json({ ok: true, total: body.items.length, importados: toUpsert.length, errores: errors })
  } catch (e) {
    console.error('POST /api/admin/inventory/import error', e)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
