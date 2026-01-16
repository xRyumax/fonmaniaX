import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient, TipoProducto } from '@prisma/client'
import { requireAdmin } from '@/lib/server/auth'

const prisma = new PrismaClient()

export async function GET(req: NextRequest) {
  try {
    const payload = requireAdmin(req)
    if (!payload) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

    const { searchParams } = new URL(req.url)
    const q = searchParams.get('q')?.trim()
    const codigo = searchParams.get('codigo')?.trim()
    const nombre = searchParams.get('nombre')?.trim()
    const marca = searchParams.get('marca')?.trim()
    const tipo = searchParams.get('tipo')?.trim()?.toUpperCase() as keyof typeof TipoProducto | undefined
    const precioMin = searchParams.get('precioMin')
    const precioMax = searchParams.get('precioMax')
    const stockBajo = searchParams.get('stockBajo') === '1'

    const take = Math.min(parseInt(searchParams.get('take') || '50', 10), 100)
    const skip = Math.max(parseInt(searchParams.get('skip') || '0', 10), 0)

    const where: any = {}
    if (q) {
      where.OR = [
        { nombre: { contains: q, mode: 'insensitive' } },
        { marca: { contains: q, mode: 'insensitive' } },
        { codigoModelo: { contains: q, mode: 'insensitive' } },
      ]
    }
    if (codigo) {
      where.codigoModelo = { contains: codigo, mode: 'insensitive' }
    }
    if (nombre) {
      where.nombre = { contains: nombre, mode: 'insensitive' }
    }
    if (marca) {
      where.marca = { contains: marca, mode: 'insensitive' }
    }
    if (tipo && (tipo === 'CELULAR' || tipo === 'ACCESORIO')) {
      where.tipo = tipo
    }
    if (precioMin || precioMax) {
      where.precio = {}
      if (precioMin) (where.precio as any).gte = parseFloat(precioMin)
      if (precioMax) (where.precio as any).lte = parseFloat(precioMax)
    }

    // Si no requerimos stock bajo, usamos paginación normal en DB
    if (!stockBajo) {
      const [items, total] = await Promise.all([
        prisma.producto.findMany({
          where,
          select: {
            id: true,
            nombre: true,
            tipo: true,
            precio: true,
            marca: true,
            imagenes: true,
            inventario: { select: { cantidad: true, stockMinimo: true } },
          },
          orderBy: { nombre: 'asc' },
          skip,
          take,
        }),
        prisma.producto.count({ where }),
      ])

      const products = items.map((p) => ({
        id: p.id,
        nombre: p.nombre,
        tipo: p.tipo,
        precio: Number(p.precio),
        marca: p.marca,
        imagen: p.imagenes?.[0] || null,
        stock: p.inventario.reduce((acc, it) => acc + it.cantidad, 0),
      }))

      return NextResponse.json({ total, skip, take, items: products })
    }

    // Para stockBajo filtramos en memoria (cap de 500 items) y luego aplicamos paginación manual
    const MAX_FETCH = 500
    const itemsAll = await prisma.producto.findMany({
      where,
      select: {
        id: true,
        nombre: true,
        tipo: true,
        precio: true,
        marca: true,
        imagenes: true,
        inventario: { select: { cantidad: true, stockMinimo: true } },
      },
      orderBy: { nombre: 'asc' },
      take: MAX_FETCH,
    })
    const mapped = itemsAll.map((p) => ({
      id: p.id,
      nombre: p.nombre,
      tipo: p.tipo,
      precio: Number(p.precio),
      marca: p.marca,
      imagen: p.imagenes?.[0] || null,
      stock: p.inventario.reduce((acc, it) => acc + it.cantidad, 0),
      anyBelowMin: p.inventario.some(it => it.cantidad < (it.stockMinimo ?? 0)),
    }))
    const filtered = mapped.filter(p => p.stock <= 5 || p.anyBelowMin)
    const total = filtered.length
    const sliced = filtered.slice(skip, skip + take).map(({ anyBelowMin, ...rest }) => rest)
    return NextResponse.json({ total, skip, take, items: sliced })
  } catch (e) {
    console.error('GET /api/admin/products error', e)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const payload = requireAdmin(req)
    if (!payload) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

    const body = await req.json().catch(() => ({}))
    const {
      codigoModelo,
      nombre,
      marca,
      precio,
      tipo,
      descripcion,
      imagenes,
      sistema_operativo,
      ram,
      almacenamiento,
      bateria,
      camara,
      conectividad,
      compatible_con,
      color,
      material,
      inventario,
    } = body || {}

    if (!codigoModelo || !nombre || !marca || typeof precio !== 'number' || !tipo) {
      return NextResponse.json({ error: 'Datos requeridos faltantes' }, { status: 400 })
    }
    if (!(tipo in TipoProducto)) {
      return NextResponse.json({ error: 'Tipo inválido' }, { status: 400 })
    }

    const created = await prisma.$transaction(async (tx) => {
      const producto = await tx.producto.create({
        data: {
          codigoModelo,
          nombre,
          marca,
          precio,
          tipo,
          descripcion: descripcion || null,
          imagenes: Array.isArray(imagenes) ? imagenes : typeof imagenes === 'string' ? imagenes.split(/\n|,/).map((s) => s.trim()).filter(Boolean) : [],
          sistema_operativo: sistema_operativo || null,
          ram: ram || null,
          almacenamiento: almacenamiento || null,
          bateria: bateria || null,
          camara: camara || null,
          conectividad: conectividad || null,
          compatible_con: compatible_con || null,
          color: color || null,
          material: material || null,
        },
        select: { id: true },
      })

      if (Array.isArray(inventario)) {
        for (const it of inventario) {
          if (!it?.tiendaId) continue
          await tx.inventario.upsert({
            where: { productoId_tiendaId: { productoId: producto.id, tiendaId: it.tiendaId } },
            update: {
              cantidad: typeof it.cantidad === 'number' ? it.cantidad : 0,
              stockMinimo: typeof it.stockMinimo === 'number' ? it.stockMinimo : 5,
            },
            create: {
              productoId: producto.id,
              tiendaId: it.tiendaId,
              cantidad: typeof it.cantidad === 'number' ? it.cantidad : 0,
              stockMinimo: typeof it.stockMinimo === 'number' ? it.stockMinimo : 5,
            },
          })
        }
      }

      return producto
    })

    return NextResponse.json({ id: created.id }, { status: 201 })
  } catch (e: any) {
    console.error('POST /api/admin/products error', e)
    const message = e?.code === 'P2002' ? 'codigoModelo ya existe' : 'Error interno'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
