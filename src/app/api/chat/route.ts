import { NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const messages = Array.isArray(body?.messages) ? body.messages : null
    const requestedModel = typeof body?.model === 'string' ? body.model : undefined

    if (!messages) {
      return NextResponse.json({ error: 'messages[] requerido' }, { status: 400 })
    }

    // 1) Simple intent parsing from the last user message
    const lastUserMsg = [...messages].reverse().find((m: any) => m.role === 'user')?.content as string | undefined

    let brand: string | undefined
    let maxPrice: number | undefined
    let keywords: string[] = []

    if (lastUserMsg) {
      const raw = lastUserMsg.toLowerCase()
      const knownBrands = ['samsung','xiaomi','motorola','infinix','honor','zte','poco','apple','realme','huawei','nokia','tecno','oppo','vivo']
      brand = knownBrands.find(b => raw.includes(b))

      // extract numbers as budget (S/.)
      const nums = raw.match(/\d+[\.,]?\d*/g)
      if (nums && nums.length) {
        const last = nums[nums.length - 1].replace(',', '.')
        const n = Number(last)
        if (!Number.isNaN(n) && n > 0) maxPrice = n
      }

      // naive keywords (exclude stopwords)
      const stops = new Set(['el','la','los','las','de','del','y','o','para','por','que','un','una','mi','me','quiero','necesito','busco','celular','celulares','telefono','teléfono'])
      keywords = raw.split(/[^a-z0-9áéíóúüñ]+/i).filter(w => w && !stops.has(w) && !knownBrands.includes(w))
    }

    // 2) Query Prisma for matching products (CELULAR)
    const whereAny: any = { tipo: 'CELULAR' }
    if (brand) whereAny.marca = { contains: brand, mode: 'insensitive' }
    if (maxPrice) whereAny.precio = { lte: maxPrice }
    if (keywords.length > 0) {
      whereAny.OR = [
        { nombre: { contains: keywords[0], mode: 'insensitive' } },
        { descripcion: { contains: keywords[0], mode: 'insensitive' } }
      ]
    }

    let productos: any[] = []
    try {
      productos = await prisma.producto.findMany({
        where: whereAny,
        orderBy: { precio: 'asc' },
        take: 10,
        select: {
          id: true,
          nombre: true,
          marca: true,
          precio: true,
          almacenamiento: true,
          ram: true,
          color: true,
        }
      })
    } catch (e) {
      // If DB fails, continue without context
      productos = []
    }

    // 3) Build context string
    const contextLines = productos.map(p => {
      const price = Number(p.precio)
      const attrs = [p.marca, p.ram, p.almacenamiento, p.color].filter(Boolean).join(' | ')
      return `- ${p.nombre} (S/. ${price.toFixed(2)})${attrs ? ` — ${attrs}` : ''} — Link: /product/${p.id}`
    })

    const context = contextLines.length
      ? `Productos relevantes del catálogo (usa solo esto para responder):\n${contextLines.join('\n')}`
      : 'No se encontraron productos coincidentes en el catálogo para este criterio.'

    // 4) Compose chat with a system instruction + context
    const base = process.env.OLLAMA_BASE_URL || 'http://localhost:11434'
    const model = requestedModel || process.env.OLLAMA_MODEL || 'llama3.1:8b'

    const sys = {
      role: 'system',
      content: 'Eres un asesor especializado de Fonmania, una tienda de celulares. SOLO puedes responder preguntas relacionadas con celulares, productos, precios, garantías, métodos de pago, envíos y servicios de la tienda. Si te preguntan sobre otros temas (clima, deportes, política, etc.), responde cortésmente que solo puedes ayudar con información de la tienda Fonmania. Responde en español, breve y práctico. Usa solo el contexto provisto de productos.'
    }
    const ctx = { role: 'user', content: context }
    const fullMessages = [sys, ctx, ...messages]

    const res = await fetch(`${base}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, messages: fullMessages, stream: false })
    })

    if (!res.ok) {
      const text = await res.text().catch(() => '')
      return NextResponse.json({ error: `Ollama error: ${res.status} ${text}` }, { status: 502, headers: { 'x-context-size': String(contextLines.length) } })
    }

    const data = await res.json()
    const reply = data?.message?.content ?? ''
    return NextResponse.json({ reply, context: contextLines }, { headers: { 'x-context-size': String(contextLines.length) } })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Internal error' }, { status: 500 })
  }
}
