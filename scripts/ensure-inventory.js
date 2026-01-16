// Script para asegurar que todos los productos tengan inventario
const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
  console.log('🔍 Verificando inventario de productos...')

  // Obtener o crear tienda por defecto
  let tienda = await prisma.tienda.findFirst()
  if (!tienda) {
    console.log('📦 Creando tienda por defecto...')
    tienda = await prisma.tienda.create({
      data: {
        nombre: 'Fonmania Principal',
        direccion: 'Lima, Perú',
        telefono: '14155238886',
        horario: '9:00 AM - 8:00 PM'
      }
    })
    console.log(`✅ Tienda creada: ${tienda.nombre}`)
  } else {
    console.log(`✅ Usando tienda: ${tienda.nombre}`)
  }

  // Obtener todos los productos
  const productos = await prisma.producto.findMany({
    select: { id: true, nombre: true, tipo: true }
  })

  console.log(`📱 Encontrados ${productos.length} productos`)

  let creados = 0
  let actualizados = 0

  for (const producto of productos) {
    const inventarioExistente = await prisma.inventario.findUnique({
      where: {
        productoId_tiendaId: {
          productoId: producto.id,
          tiendaId: tienda.id
        }
      }
    })

    if (!inventarioExistente) {
      // Crear inventario con stock inicial
      await prisma.inventario.create({
        data: {
          productoId: producto.id,
          tiendaId: tienda.id,
          cantidad: producto.tipo === 'CELULAR' ? 15 : 30, // Más stock para accesorios
          stockMinimo: 5,
          ubicacion: 'Almacén Principal'
        }
      })
      creados++
      console.log(`  ➕ Inventario creado para: ${producto.nombre}`)
    } else if (inventarioExistente.cantidad === 0) {
      // Actualizar productos sin stock
      await prisma.inventario.update({
        where: {
          productoId_tiendaId: {
            productoId: producto.id,
            tiendaId: tienda.id
          }
        },
        data: {
          cantidad: producto.tipo === 'CELULAR' ? 10 : 20
        }
      })
      actualizados++
      console.log(`  🔄 Stock actualizado para: ${producto.nombre}`)
    }
  }

  console.log('\n✨ Proceso completado:')
  console.log(`   - ${creados} inventarios creados`)
  console.log(`   - ${actualizados} inventarios actualizados`)
  console.log(`   - ${productos.length - creados - actualizados} ya tenían stock`)
}

main()
  .catch((e) => {
    console.error('❌ Error:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
