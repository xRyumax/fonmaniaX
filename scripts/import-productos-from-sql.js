/*
  scripts/import-productos-from-sql.js
  - Lee producto.sql (dump MySQL) y lo importa al esquema Prisma (Postgres)
  - Mapeará columnas directas y guardará el resto en Producto.meta
*/

const fs = require('fs')
const path = require('path')
const { PrismaClient } = require('@prisma/client')

// Mapeo conocido de IDs de marca a nombres legibles
const KNOWN_BRANDS = {
  'marca-1': 'Honor',
  'marca-2': 'Samsung',
  'marca-3': 'Xiaomi',
  'marca-6': 'OnePlus',
  'marca-7': 'JBL',
  'marca-8': 'Infinix',
  'marca-9': 'ZTE',
}

function inferBrandFromName(nombre = '') {
  const n = String(nombre).toLowerCase()
  if (n.startsWith('samsung')) return 'Samsung'
  if (n.startsWith('motorola') || n.includes(' moto ')) return 'Motorola'
  if (n.startsWith('honor')) return 'Honor'
  if (n.startsWith('xiaomi')) return 'Xiaomi'
  if (n.startsWith('redmi')) return 'Xiaomi'
  if (n.startsWith('poco') || n.startsWith('poco ')) return 'POCO'
  if (n.startsWith('oneplus')) return 'OnePlus'
  if (n.startsWith('infinix')) return 'Infinix'
  if (n.startsWith('zte')) return 'ZTE'
  if (n.startsWith('huawei')) return 'Huawei'
  if (n.startsWith('apple') || n.startsWith('iphone')) return 'Apple'
  return null
}

const prisma = new PrismaClient()

function extractInsertBlocks(sql) {
  const blocks = []
  const regex = /INSERT\s+INTO\s+`producto`\s*\(([^)]+)\)\s*VALUES\s*/gi
  let match
  let lastIndex = 0
  while ((match = regex.exec(sql)) !== null) {
    const cols = match[1]
    const start = regex.lastIndex
    // Find the terminating semicolon for this INSERT
    let i = start
    let depth = 0
    let inString = false
    let stringChar = ''
    while (i < sql.length) {
      const ch = sql[i]
      if (inString) {
        if (ch === stringChar) {
          // check escape by backslash
          if (sql[i - 1] !== '\\') inString = false
        }
      } else {
        if (ch === '\'' || ch === '"') {
          inString = true
          stringChar = ch
        } else if (ch === '(') {
          depth++
        } else if (ch === ')') {
          depth = Math.max(0, depth - 1)
        } else if (ch === ';' && depth === 0) {
          break
        }
      }
      i++
    }
    const valuesPart = sql.slice(start, i)
    blocks.push({ columns: cols, valuesPart })
    lastIndex = i + 1
    regex.lastIndex = lastIndex
  }
  return blocks
}

function splitTuples(valuesPart) {
  const tuples = []
  let i = 0
  let inString = false
  let stringChar = ''
  let depth = 0
  let current = ''
  while (i < valuesPart.length) {
    const ch = valuesPart[i]
    current += ch
    if (inString) {
      if (ch === stringChar && valuesPart[i - 1] !== '\\') {
        inString = false
      }
    } else {
      if (ch === '\'' || ch === '"') {
        inString = true
        stringChar = ch
      } else if (ch === '(') {
        depth++
      } else if (ch === ')') {
        depth = Math.max(0, depth - 1)
        if (depth === 0) {
          tuples.push(current.trim())
          current = ''
          // skip comma and spaces following
          while (i + 1 < valuesPart.length && /[\s,]/.test(valuesPart[i + 1])) i++
        }
      }
    }
    i++
  }
  return tuples
}

function splitFields(tuple) {
  // tuple like: (val1, 'val2', NULL, '{"json":true}', 123)
  // remove surrounding parentheses if present
  let s = tuple.trim()
  if (s.startsWith('(') && s.endsWith(')')) s = s.slice(1, -1)
  const fields = []
  let i = 0
  let inString = false
  let stringChar = ''
  let depth = 0 // for JSON braces
  let token = ''
  while (i < s.length) {
    const ch = s[i]
    if (inString) {
      token += ch
      if (ch === stringChar && s[i - 1] !== '\\') inString = false
    } else {
      if (ch === '\'' || ch === '"') {
        inString = true
        stringChar = ch
        token += ch
      } else if (ch === '{' || ch === '[') {
        depth++
        token += ch
      } else if (ch === '}' || ch === ']') {
        depth = Math.max(0, depth - 1)
        token += ch
      } else if (ch === ',' && depth === 0) {
        fields.push(token.trim())
        token = ''
      } else {
        token += ch
      }
    }
    i++
  }
  if (token.trim().length) fields.push(token.trim())
  return fields
}

function parseSqlValue(raw) {
  const v = raw.trim()
  if (v.toUpperCase() === 'NULL') return null
  if (v.startsWith("'") && v.endsWith("'")) {
    const inner = v.slice(1, -1)
    // unescape \\ and \", \\'
    return inner.replace(/\\n/g, '\n').replace(/\\r/g, '\r').replace(/\\'/g, "'").replace(/\\\\/g, '\\')
  }
  // numbers
  if (!isNaN(Number(v))) return Number(v)
  return v
}

function parseJsonSafely(str) {
  try {
    return JSON.parse(str)
  } catch {
    return null
  }
}

async function ensureTiendaCentral() {
  let tienda = await prisma.tienda.findFirst({ where: { nombre: 'Tienda Central' } })
  if (!tienda) {
    tienda = await prisma.tienda.create({
      data: { nombre: 'Tienda Central', direccion: 'Por definir', telefono: '000000000' }
    })
  }
  return tienda
}

async function main() {
  const sqlPath = path.resolve(process.cwd(), 'producto.sql')
  if (!fs.existsSync(sqlPath)) {
    console.error('No se encontró producto.sql en el directorio del proyecto')
    process.exit(1)
  }
  const sql = fs.readFileSync(sqlPath, 'utf8')
  const blocks = extractInsertBlocks(sql)
  if (!blocks.length) {
    console.log('No se encontraron bloques INSERT INTO `producto`')
    return
  }

  const tienda = await ensureTiendaCentral()

  for (const block of blocks) {
    const columns = block.columns.split(',').map(c => c.replace(/[`\s]/g, ''))
    const tuples = splitTuples(block.valuesPart)
    console.log(`Procesando ${tuples.length} filas...`)

    for (const t of tuples) {
      const rawFields = splitFields(t)
      if (rawFields.length !== columns.length) {
        console.warn('Columnas y valores no coinciden, omitiendo fila')
        continue
      }
      const row = {}
      for (let i = 0; i < columns.length; i++) {
        row[columns[i]] = parseSqlValue(rawFields[i])
      }

      // Construcción de Producto Prisma
      const imagenesJson = typeof row.imagenes === 'string' ? parseJsonSafely(row.imagenes) : row.imagenes
      const images = []
      if (imagenesJson && typeof imagenesJson === 'object') {
        if (imagenesJson.principal) images.push(String(imagenesJson.principal))
        if (Array.isArray(imagenesJson.galeria)) images.push(...imagenesJson.galeria.map(String))
      }
      if (!images.length && row.imagen) images.push(String(row.imagen))

      const meta = {
        precioAnterior: row.precioAnterior ?? null,
        descripcionLarga: row.descripcionLarga ?? null,
        gama: row.gama ?? null,
        flags: {
          destacado: !!row.destacado,
          nuevo: !!row.nuevo,
          oferta: !!row.oferta,
          envioGratis: !!row.envioGratis,
          stockLimitado: !!row.stockLimitado,
          agotado: !!row.agotado,
          popular: !!row.popular,
        },
        rating: row.rating ?? null,
        reviews: row.reviews ?? null,
        vendidos: row.vendidos ?? null,
        especificaciones: typeof row.especificaciones === 'string' ? parseJsonSafely(row.especificaciones) : row.especificaciones,
        colores: typeof row.colores === 'string' ? parseJsonSafely(row.colores) : row.colores,
        etiquetas: typeof row.etiquetas === 'string' ? parseJsonSafely(row.etiquetas) : row.etiquetas,
        fechaLanzamiento: row.fechaLanzamiento ?? null,
        activo: row.activo ?? null,
        createdAt: row.createdAt ?? null,
        updatedAt: row.updatedAt ?? null,
      }

      // Upsert Categoria / Marca (si vienen ids, usamos esos ids; nombre igual al id si no hay nombre)
      let categoriaConnect = undefined
      if (row.categoriaId) {
        const cat = await prisma.categoria.upsert({
          where: { id: String(row.categoriaId) },
          update: {},
          create: { id: String(row.categoriaId), nombre: String(row.categoriaId) },
        })
        categoriaConnect = { categoria: { connect: { id: cat.id } } }
      }

      let marcaConnect = undefined
      let brandName = null
      if (row.marcaId) {
        brandName = KNOWN_BRANDS[String(row.marcaId)] || inferBrandFromName(row.nombre) || 'Desconocida'
        const mar = await prisma.marca.upsert({
          where: { id: String(row.marcaId) },
          update: { nombre: brandName },
          create: { id: String(row.marcaId), nombre: brandName },
        })
        marcaConnect = { marcaEntidad: { connect: { id: mar.id } } }
      } else {
        brandName = inferBrandFromName(row.nombre) || 'Desconocida'
      }

      // Upsert Producto
      const producto = await prisma.producto.upsert({
        where: { id: String(row.id) },
        update: {
          nombre: String(row.nombre),
          slug: row.slug ? String(row.slug) : null,
          precio: Number(row.precio || 0),
          imagenes: images,
          // Guardar nombre de marca legible
          marca: brandName,
          meta,
          ...(categoriaConnect || {}),
          ...(marcaConnect || {}),
        },
        create: {
          id: String(row.id),
          codigoModelo: String(row.slug || row.id).slice(0, 50),
          nombre: String(row.nombre),
          slug: row.slug ? String(row.slug) : null,
          descripcion: typeof row.descripcion === 'string' ? row.descripcion : null,
          precio: Number(row.precio || 0),
          imagenes: images,
          tipo: 'CELULAR',
          marca: brandName,
          meta,
          ...(categoriaConnect || {}),
          ...(marcaConnect || {}),
        },
      })

      // Inventario a partir de stock
      if (typeof row.stock === 'number' && row.stock > 0) {
        await prisma.inventario.upsert({
          where: { productoId_tiendaId: { productoId: producto.id, tiendaId: tienda.id } },
          update: { cantidad: row.stock },
          create: {
            productoId: producto.id,
            tiendaId: tienda.id,
            cantidad: row.stock,
            stockMinimo: 2,
          },
        })
      }
    }
  }

  console.log('Importación de productos completada')
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
}).finally(async () => {
  await prisma.$disconnect()
})
