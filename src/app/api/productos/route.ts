import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function GET(req: Request) {
  try {
    const url = new URL(req.url)
    const tipo = url.searchParams.get('tipo') || undefined // e.g. 'CELULAR' | 'ACCESORIO'
    const page = Number(url.searchParams.get('page') || '1')
    const pageSize = Number(url.searchParams.get('pageSize') || '0') // 0 = sin paginar (todos)
    const search = url.searchParams.get('q') || undefined
    const marca = url.searchParams.get('marca') || undefined

    const where: any = {}
    if (tipo) where.tipo = tipo
    if (marca) where.marca = marca
    if (search) {
      where.OR = [
        { nombre: { contains: search, mode: 'insensitive' } },
        { descripcion: { contains: search, mode: 'insensitive' } },
        { marca: { contains: search, mode: 'insensitive' } },
      ]
    }

    const skip = pageSize > 0 ? (page - 1) * pageSize : undefined
    const take = pageSize > 0 ? pageSize : undefined

    const productos = await prisma.producto.findMany({
      where,
      include: { inventario: true },
      orderBy: { creadoEn: 'desc' },
      skip,
      take,
    })

    const normalizarImagenes = (imagenes: any): string[] => {
      // Soporta: arreglo de strings (modelo actual) o string JSON con { principal, galeria[] }
      if (Array.isArray(imagenes)) return imagenes
      if (typeof imagenes === 'string') {
        try {
          const parsed = JSON.parse(imagenes)
          if (parsed && typeof parsed === 'object') {
            const lista: string[] = []
            if (parsed.principal) lista.push(parsed.principal)
            if (Array.isArray(parsed.galeria)) lista.push(...parsed.galeria)
            return lista
          }
        } catch {}
      }
      return []
    }

    const productosTransformados = productos.map((p) => ({
      id: p.id,
      nombre: p.nombre,
      precio: Number(p.precio),
      marca: p.marca,
      tipo: p.tipo,
      imagenes: normalizarImagenes(p.imagenes) || [],
      almacenamiento: p.almacenamiento ?? null,
      color: p.color ?? null,
      stock: p.inventario?.[0]?.cantidad || 0,
      creadoEn: p.creadoEn,
      // Exponer algunos campos de meta para orden y etiquetas
      vendidos: typeof (p as any).meta === 'object' && (p as any).meta ? Number((p as any).meta.vendidos || 0) : 0,
      precioAnterior: typeof (p as any).meta === 'object' && (p as any).meta ? Number((p as any).meta.precioAnterior || 0) : 0,
      meta: (p as any).meta ?? null,
    }))

    return NextResponse.json(productosTransformados)
  } catch (error) {
    console.error('Error al obtener los productos:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
