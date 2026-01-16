import { NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const DEFAULTS = {
  marcas: ['Apple','Samsung','Xiaomi','Huawei','Honor','Motorola','Infinix','POCO','Realme','OPPO','Nokia','ZTE','Tecno','Vivo','OnePlus'],
  ram: ['2GB','3GB','4GB','6GB','8GB','12GB','16GB','24GB'],
  almacenamiento: ['32GB','64GB','128GB','256GB','512GB','1TB'],
  bateria: ['3000mAh','4000mAh','4500mAh','5000mAh','5200mAh','6000mAh','7000mAh'],
  camara: ['12MP','32MP','48MP','50MP','64MP','108MP','200MP'],
  conectividad: ['4G','5G','NFC','Wi‑Fi 5','Wi‑Fi 6','Wi‑Fi 6E','Wi‑Fi 7','Bluetooth 5.0','Bluetooth 5.2','Bluetooth 5.3','Dual SIM','eSIM','GPS'],
}

function uniq<T>(arr: T[]) { return Array.from(new Set(arr)) }

function cleanBrand(v: string) {
  const s = (v || '').trim()
  if (!s) return ''
  // Solo letras, números, espacio y signos simples; longitud razonable
  if (!/^[A-Za-z0-9 .+\-]{2,30}$/.test(s)) return ''
  return s
}

function cleanGB(v: string) {
  const m = /(\d{1,2})\s*GB/i.exec(v || '')
  if (!m) return ''
  const n = parseInt(m[1], 10)
  const allowed = [2,3,4,6,8,12,16,24]
  return allowed.includes(n) ? `${n}GB` : ''
}

function cleanStorage(v: string) {
  const m = /(\d{2,4})\s*GB|(\d)\s*TB/i.exec(v || '')
  if (!m) return ''
  if (m[2]) {
    const tb = parseInt(m[2], 10)
    if (tb === 1) return '1TB'
    return ''
  }
  const gb = parseInt(m[1], 10)
  const allowed = [32,64,128,256,512]
  return allowed.includes(gb) ? `${gb}GB` : ''
}

function cleanBattery(v: string) {
  const m = /(\d{3,5})\s*m?Ah/i.exec(v || '')
  if (!m) return ''
  const n = parseInt(m[1], 10)
  if (n < 3000 || n > 8000) return ''
  // Normalizar a mAh
  return `${n}mAh`
}

function cleanCamera(v: string) {
  const m = /(\d{2,3})\s*MP/i.exec(v || '')
  if (!m) return ''
  const n = parseInt(m[1], 10)
  const allowed = [12,32,48,50,64,108,200]
  return allowed.includes(n) ? `${n}MP` : ''
}

function cleanConnectivityList(values: (string|null)[], defaults: string[]) {
  const normalized = values
    .filter((v): v is string => !!v)
    .map(v => v.split(',').map(x => x.trim()))
    .flat()
  const allowed = new Set(defaults)
  return uniq(normalized.filter(v => allowed.has(v)))
}

export async function GET() {
  try {
    // Obtener valores distintos existentes para enriquecer las opciones
    const [marcas, rams, almacs, bats, cams, conns] = await Promise.all([
      prisma.producto.findMany({ select: { marca: true }, distinct: ['marca'], take: 200 }),
      prisma.producto.findMany({ select: { ram: true }, distinct: ['ram'], take: 200 }),
      prisma.producto.findMany({ select: { almacenamiento: true }, distinct: ['almacenamiento'], take: 200 }),
      prisma.producto.findMany({ select: { bateria: true }, distinct: ['bateria'], take: 200 }),
      prisma.producto.findMany({ select: { camara: true }, distinct: ['camara'], take: 200 }),
      prisma.producto.findMany({ select: { conectividad: true }, distinct: ['conectividad'], take: 200 }),
    ])

    // Limpieza por categoría
    const brandClean = uniq([
      ...DEFAULTS.marcas,
      ...marcas.map(m => cleanBrand(m.marca)).filter(Boolean) as string[]
    ]).sort()

    const ramClean = uniq([
      ...DEFAULTS.ram,
      ...rams.map(m => cleanGB(m.ram || '')).filter(Boolean) as string[]
    ])

    const storageClean = uniq([
      ...DEFAULTS.almacenamiento,
      ...almacs.map(m => cleanStorage(m.almacenamiento || '')).filter(Boolean) as string[]
    ])

    const batteryClean = uniq([
      ...DEFAULTS.bateria,
      ...bats.map(m => cleanBattery(m.bateria || '')).filter(Boolean) as string[]
    ])

    const cameraClean = uniq([
      ...DEFAULTS.camara,
      ...cams.map(m => cleanCamera(m.camara || '')).filter(Boolean) as string[]
    ])

    const connectivityClean = uniq([
      ...DEFAULTS.conectividad,
      ...cleanConnectivityList(conns.map(m => m.conectividad), DEFAULTS.conectividad)
    ])

    const opciones = {
      marcas: brandClean,
      ram: ramClean,
      almacenamiento: storageClean,
      bateria: batteryClean,
      camara: cameraClean,
      conectividad: connectivityClean,
      sistemas: {
        ios: ['iOS 17','iOS 18'],
        android: ['Android 12','Android 13','Android 14','Android 15','MagicOS 8.0','MagicOS 9.0','HyperOS','MIUI 14'],
      },
    }

    return NextResponse.json(opciones)
  } catch (e) {
    console.error('GET /api/admin/meta/options error', e)
    return NextResponse.json(DEFAULTS, { status: 200 })
  }
}
