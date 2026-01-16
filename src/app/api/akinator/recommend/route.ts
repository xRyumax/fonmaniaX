import { NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

function summarizePreferences(answers: Record<string, any>) {
  const pick = (id: string) => answers?.[id]?.value || null
  const label = (id: string) => answers?.[id]?.label || null
  const prefs: any = {
    presupuesto: pick('presupuesto'),
    sistema_operativo: pick('sistema_operativo'),
    bateria: pick('bateria'),
    tamano_pantalla: pick('tamano_pantalla'),
    diseno: pick('diseno'),
    camara_selfie: pick('camara_selfie'),
    rendimiento: pick('rendimiento'),
    almacenamiento: pick('almacenamiento'),
    conectividad_5g: pick('conectividad_5g'),
    camara_principal: pick('camara_principal'),
  }
  const readable = Object.entries(prefs)
    .filter(([, v]) => v && v !== 'any' && v !== 'no_importa' && v !== 'no_se')
    .map(([k, v]) => `${k}: ${v}`)
    .join('; ')
  return { prefs, readable }
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null)
    const answers = body?.answers || {}
    const topK = Math.min(Math.max(Number(body?.topK || 5), 1), 10)

    // 1) Obtener catálogo base (solo celulares con stock > 0)
    const productos = await prisma.producto.findMany({
      where: {
        tipo: 'CELULAR',
        inventario: { some: { cantidad: { gt: 0 } } },
      },
      select: {
        id: true,
        nombre: true,
        marca: true,
        precio: true,
        descripcion: true,
        almacenamiento: true,
        ram: true,
        color: true,
        imagenes: true,
        meta: true,
      },
      take: 80,
    })

    const { readable } = summarizePreferences(answers)

    // 2) Construir contexto compacto de productos
    const lines = productos.map((p) => {
      const price = Number(p.precio)
      const attrs = [p.marca, p.ram, p.almacenamiento, p.color].filter(Boolean).join(' | ')
      return `- ${p.id} :: ${p.nombre} — S/. ${price.toFixed(2)}${attrs ? ` — ${attrs}` : ''}`
    })

    const base = process.env.OLLAMA_BASE_URL || 'http://localhost:11434'
    const model = process.env.OLLAMA_MODEL || 'llama3.1:8b'

    const system = {
      role: 'system',
      content:
        'Eres un recomendador de productos para Fonmania. Responde SOLO en JSON válido. Debes elegir los mejores celulares según las preferencias y justificar con 2-4 razones concretas (precio, RAM, almacenamiento, 5G, cámara, batería). Devuelve IDs exactos de productos (campo id en el contexto).',
    }

    const user = {
      role: 'user',
      content: `Preferencias del usuario: ${readable || 'sin preferencias claras'}\n\nCatálogo (id :: nombre — precio — atributos):\n${lines.join('\n')}\n\nInstrucciones de salida estricta (JSON):\n{\n  "recommendations": [\n    { "id": "<id>", "score": <0-100>, "reasons": ["..."] }\n  ]\n}\nDevuelve exactamente ${topK} recomendaciones si es posible. No incluyas texto fuera del JSON.`,
    }

    const r = await fetch(`${base}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, stream: false, messages: [system, user] }),
    })

    if (!r.ok) {
      const t = await r.text().catch(() => '')
      return NextResponse.json({ error: `Ollama error ${r.status}`, detail: t }, { status: 502 })
    }

    const data = await r.json()
    const content: string = data?.message?.content || ''

    // 3) Intentar parsear JSON de la respuesta
    let jsonStr = content.trim()
    const fenced = jsonStr.match(/```json\n([\s\S]*?)```/i)
    if (fenced) jsonStr = fenced[1]

    let parsed: any = null
    try {
      parsed = JSON.parse(jsonStr)
    } catch {
      // fallback: intentar extraer objeto con heurística simple
      const start = jsonStr.indexOf('{')
      const end = jsonStr.lastIndexOf('}')
      if (start >= 0 && end > start) {
        try { parsed = JSON.parse(jsonStr.slice(start, end + 1)) } catch {}
      }
    }

    if (!parsed?.recommendations || !Array.isArray(parsed.recommendations)) {
      return NextResponse.json({ error: 'Formato de respuesta inválido de Ollama', raw: content }, { status: 502 })
    }

    // 4) Mapear a productos reales
    const byId = new Map(productos.map((p) => [p.id, p]))
    const results = parsed.recommendations
      .map((r: any) => ({ id: String(r.id), score: Number(r.score || 0), reasons: Array.isArray(r.reasons) ? r.reasons.slice(0, 4) : [] }))
      .filter((r: any) => byId.has(r.id))
      .slice(0, topK)
      .map((r: any) => ({ product: byId.get(r.id), matchPercentage: Math.max(0, Math.min(100, Math.round(r.score))), matchedCriteria: r.reasons }))

    return NextResponse.json({ results })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Internal error' }, { status: 500 })
  }
}
