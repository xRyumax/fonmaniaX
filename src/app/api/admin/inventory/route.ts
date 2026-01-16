import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/server/auth'
import { prisma } from '@/lib/prisma'
import type { Prisma } from '@prisma/client'

export async function GET(req: NextRequest) {
  try {
    const payload = requireAdmin(req)
    if (!payload) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

    const { searchParams } = new URL(req.url)
    const q = searchParams.get('q')?.trim() || ''
    const lowStock = searchParams.get('lowStock') === '1'
    const tiendaId = searchParams.get('tiendaId') || undefined
    const take = Math.min(parseInt(searchParams.get('take') || '20', 10), 100)
    const skip = Math.max(parseInt(searchParams.get('skip') || '0', 10), 0)

    const where: any = {}
    if (tiendaId) where.tiendaId = tiendaId
    // Nota: No podemos comparar cantidad <= stockMinimo directamente en Prisma "where" de forma portable.
    // Aplicaremos el filtro de bajo stock en memoria luego del mapeo.
    const applyLowStock = lowStock

    // Apply q filter on related product fields
    if (q) {
      where.producto = {
        OR: [
          { nombre: { contains: q, mode: 'insensitive' } },
          { codigoModelo: { contains: q, mode: 'insensitive' } },
          { marca: { contains: q, mode: 'insensitive' } },
        ],
      }
    }

    const selectInventario = {
      cantidad: true,
      stockMinimo: true,
      producto: { select: { id: true, codigoModelo: true, nombre: true, marca: true, tipo: true, precio: true } },
      tienda: { select: { id: true, nombre: true } },
    } satisfies Prisma.InventarioSelect
    type Row = Prisma.InventarioGetPayload<{ select: typeof selectInventario }>

    const [rows, total] = await Promise.all([
      prisma.inventario.findMany({
        where,
        select: selectInventario,
        orderBy: [{ cantidad: 'asc' }, { producto: { nombre: 'asc' } }],
        ...(applyLowStock ? {} : { skip, take }),
      }) as Promise<Row[]>,
      prisma.inventario.count({ where }),
    ])

    const items = rows.map((r) => ({
      productoId: r.producto.id,
      codigo: r.producto.codigoModelo,
      nombre: r.producto.nombre,
      marca: r.producto.marca,
      tipo: r.producto.tipo,
      precio: Number(r.producto.precio),
      cantidad: r.cantidad,
      stockMinimo: r.stockMinimo,
      tienda: r.tienda,
      bajoStock: r.cantidad <= r.stockMinimo,
    }))

    // Si se pidió solo bajo stock, filtramos y paginamos en memoria
    let list = items
    if (applyLowStock) {
      list = items.filter((it) => it.cantidad <= it.stockMinimo)
    }
    const totalCount = applyLowStock ? list.length : total
    const pageItems = applyLowStock ? list.slice(skip, skip + take) : list

    // Demo fallback
    const url = new URL(req.url)
    const allowDemo = (process.env.NODE_ENV !== 'production') || process.env.DEMO_MODE === 'true' || url.searchParams.get('demo') === '1'
    if (allowDemo && total === 0) {
      const demoItems = Array.from({ length: 20 }).map((_, i) => {
        const cant = Math.floor(Math.random() * 25)
        const min = 5 + Math.floor(Math.random() * 5)
        const tipos = ['CELULAR', 'ACCESORIO'] as const
        const tipo = tipos[i % tipos.length]
        const precio = tipo === 'CELULAR' ? 899 + Math.floor(Math.random() * 1500) : 29 + Math.floor(Math.random() * 120)
        return {
          productoId: `demo-prod-${i + 1}`,
          codigo: `SKU-${1000 + i}`,
          nombre: `Producto Demo ${i + 1}`,
          marca: ['Xiaomi', 'Samsung', 'Apple', 'Motorola', 'Nokia'][i % 5],
          tipo,
          precio,
          cantidad: cant,
          stockMinimo: min,
          tienda: { id: 'demo-tienda', nombre: 'Tienda Demo' },
          bajoStock: cant <= min,
        }
      })
      return NextResponse.json({ total: demoItems.length, skip, take, items: demoItems })
    }

    return NextResponse.json({ total: totalCount, skip, take, items: pageItems })
  } catch (e) {
    console.error('GET /api/admin/inventory error', e)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
