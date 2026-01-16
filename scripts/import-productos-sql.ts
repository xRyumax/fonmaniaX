/*
  Script de importación de productos desde producto.sql a Prisma/PostgreSQL
  Uso sugerido:
    - npx tsx scripts/import-productos-sql.ts
    - o npx ts-node scripts/import-productos-sql.ts
  Requisitos:
    - DATABASE_URL configurado
    - Prisma migrado: npx prisma migrate deploy
*/

import fs from 'fs'
import path from 'path'
import { PrismaClient, TipoProducto } from '@prisma/client'

const prisma = new PrismaClient()

const PROJECT_ROOT = path.resolve(__dirname, '..')
const SQL_PATH = path.resolve(PROJECT_ROOT, 'producto.sql')

// Utilidades
function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD').replace(/\p{Diacritic}+/gu, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function parseJsonSafe<T = any>(txt: string): T | null {
  try { return JSON.parse(txt) as T } catch { return null }
}

function normalizeImages(imagen: string | null, imagenesRaw: string | null): string[] {
  const out: string[] = []
  if (imagen && imagen.trim()) out.push(imagen.trim())
  if (imagenesRaw && imagenesRaw.trim()) {
    const j = parseJsonSafe<{ principal?: string; galeria?: string[] }>(imagenesRaw)
    if (j) {
      if (j.principal) out.push(j.principal)
      if (Array.isArray(j.galeria)) out.push(...j.galeria)
    }
  }
  // dedup y limpiar vacíos
  return Array.from(new Set(out.filter(Boolean)))
}

function guessBrand(nombre: string, marcaId?: string | null): string {
  if (marcaId && !/^marca-/.test(marcaId)) return marcaId
  const n = nombre.toLowerCase()
  if (/(iphone|apple)/.test(n)) return 'Apple'
  if (/(samsung|galaxy)/.test(n)) return 'Samsung'
  if (/(redmi|xiaomi)/.test(n)) return 'Xiaomi'
  if (/(poco)/.test(n)) return 'POCO'
  if (/(honor)/.test(n)) return 'Honor'
  if (/(huawei)/.test(n)) return 'Huawei'
  if (/(motorola|moto\s)/.test(n)) return 'Motorola'
  return 'Genérico'
}

function stripQuotes(v: string): string {
  if (v == null) return v as any
  let s = v.trim()
  if (s.startsWith("'") && s.endsWith("'")) s = s.slice(1, -1)
  if (s.startsWith('"') && s.endsWith('"')) s = s.slice(1, -1)
  return s
}

function unescapeSqlString(s: string): string {
  return s
    .replace(/\\n/g, '\n')
    .replace(/\\r/g, '\r')
    .replace(/\\t/g, '\t')
    .replace(/\\"/g, '"')
    .replace(/\\'/g, "'")
}

// Parser de INSERTS: soporta múltiples bloques INSERT con lista de columnas
interface InsertBlock {
  columns: string[]
  tuples: string[] // texto crudo de cada tupla (...)
}

function extractInsertBlocks(sql: string): InsertBlock[] {
  const blocks: InsertBlock[] = []
  const insertRegex = /INSERT\s+INTO\s+`?producto`?\s*\(([^)]+)\)\s*VALUES\s*/gim
  let m: RegExpExecArray | null
  while ((m = insertRegex.exec(sql)) !== null) {
    const colsRaw = m[1]
    const columns = colsRaw.split(',').map(c => c.trim().replace(/`/g, ''))
    const startIdx = insertRegex.lastIndex

    // Capturar hasta el próximo INSERT o fin de archivo
    const nextInsertIdx = (() => {
      const rest = sql.slice(startIdx)
      const n = rest.search(/\bINSERT\s+INTO\s+`?producto`?/i)
      return n === -1 ? sql.length : startIdx + n
    })()
    const valuesBlock = sql.slice(startIdx, nextInsertIdx)

    // Extraer cada tupla ( ... ) que termina en ,\n( o );
    const tuples: string[] = []
    const tupleRegex = /\(([^]*?)\)\s*(?:,\s*\n?\(|;)/g
    let t: RegExpExecArray | null
    while ((t = tupleRegex.exec(valuesBlock)) !== null) {
      tuples.push(t[1])
    }
    blocks.push({ columns, tuples })
  }
  return blocks
}

function splitTupleValues(tupleBody: string): string[] {
  // Divide por comas respetando comillas
  const out: string[] = []
  let cur = ''
  let inSingle = false
  let inDouble = false
  for (let i = 0; i < tupleBody.length; i++) {
    const ch = tupleBody[i]
    if (ch === "'" && !inDouble) {
      inSingle = !inSingle
      cur += ch
      continue
    }
    if (ch === '"' && !inSingle) {
      inDouble = !inDouble
      cur += ch
      continue
    }
    if (ch === ',' && !inSingle && !inDouble) {
      out.push(cur.trim())
      cur = ''
      continue
    }
    cur += ch
  }
  if (cur.length) out.push(cur.trim())
  return out
}

async function main() {
  if (!fs.existsSync(SQL_PATH)) {
    console.error('No se encontró producto.sql en:', SQL_PATH)
    process.exit(1)
  }
  const raw = fs.readFileSync(SQL_PATH, 'utf8')
  const sql = raw.trim()

  const blocks = extractInsertBlocks(sql)
  if (blocks.length === 0) {
    console.error('No se detectaron bloques INSERT INTO producto (...) VALUES en producto.sql')
    process.exit(1)
  }

  let imported = 0
  for (const block of blocks) {
    for (const tuple of block.tuples) {
      const fields = splitTupleValues(tuple)
      if (fields.length !== block.columns.length) {
        // Intentar tolerar diferencias: continuar
        // console.warn('Columnas vs valores no coinciden, se omite una fila.')
        continue
      }

      // Construir objeto por columnas
      const row: Record<string, string> = {}
      block.columns.forEach((c, idx) => {
        let v = stripQuotes(fields[idx])
        v = unescapeSqlString(v)
        // Convertir NULL literal
        if (/^null$/i.test(v)) v = ''
        row[c] = v
      })

      // Extraer campos de interés
      const nombre = row['nombre'] || ''
      const slug = row['slug'] || slugify(nombre)
      const descripcion = row['descripcionLarga'] || row['descripcion'] || ''
      const precioStr = row['precio'] || '0'
      const precio = Number(precioStr)
      const imagen = row['imagen'] || ''
      const imagenesRaw = row['imagenes'] || ''
      const marcaId = row['marcaId'] || row['marca'] || ''

      // Especificaciones JSON (si existen)
      const especRaw = row['especificaciones'] || ''
      const especificaciones = parseJsonSafe<any>(especRaw) || {}

      const coloresRaw = row['colores'] || ''
      const etiquetasRaw = row['etiquetas'] || ''
      const colores = parseJsonSafe<string[]>(coloresRaw) || []
      const etiquetas = parseJsonSafe<string[]>(etiquetasRaw) || []

      const imagenes = normalizeImages(imagen, imagenesRaw)
      const marca = guessBrand(nombre, marcaId)

      const data = {
        codigoModelo: slug,
        nombre,
        descripcion,
        marca,
        precio,
        imagenes,
        tipo: TipoProducto.CELULAR as TipoProducto, //no debe ser de tipo const sino el mismo TipoPorducto
        sistema_operativo: especificaciones.sistemaOperativo || especificaciones.sistema_operativo || null,
        ram: especificaciones.ram || null,
        almacenamiento: especificaciones.almacenamiento || null,
        bateria: especificaciones.bateria || null,
        camara: especificaciones.camaraPrincipal || especificaciones.camara || null,
        conectividad: especificaciones.conectividad || null,
        color: colores[0] || null,
      }

      try {
        await prisma.producto.upsert({
          where: { codigoModelo: data.codigoModelo },
          update: data,
          create: data,
        })
        imported++
      } catch (e) {
        console.error('Error importando producto', data.codigoModelo, e)
      }
    }
  }

  console.log(`Importación finalizada. Productos procesados: ${imported}`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
