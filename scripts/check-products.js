const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function checkProducts() {
  try {
    console.log('🔍 Verificando productos en la base de datos...\n')

    // Contar productos totales
    const totalProducts = await prisma.producto.count()
    console.log(`📦 Total de productos: ${totalProducts}`)

    // Contar celulares
    const celulares = await prisma.producto.count({
      where: { tipo: 'CELULAR' }
    })
    console.log(`📱 Celulares: ${celulares}`)

    // Contar accesorios
    const accesorios = await prisma.producto.count({
      where: { tipo: 'ACCESORIO' }
    })
    console.log(`🎧 Accesorios: ${accesorios}\n`)

    if (celulares === 0) {
      console.log('⚠️  NO HAY CELULARES EN LA BASE DE DATOS')
      console.log('   Ejecuta: npm run db:seed\n')
      return
    }

    // Mostrar algunos celulares de ejemplo
    console.log('📱 Celulares disponibles:\n')
    const productos = await prisma.producto.findMany({
      where: { tipo: 'CELULAR' },
      take: 5,
      select: {
        id: true,
        nombre: true,
        precio: true,
        marca: true,
        ram: true,
        almacenamiento: true,
        bateria: true,
        camara: true
      }
    })

    productos.forEach((p, i) => {
      console.log(`${i + 1}. ${p.nombre}`)
      console.log(`   Marca: ${p.marca || 'N/A'}`)
      console.log(`   Precio: S/. ${p.precio}`)
      console.log(`   RAM: ${p.ram || 'N/A'}`)
      console.log(`   Almacenamiento: ${p.almacenamiento || 'N/A'}`)
      console.log(`   Batería: ${p.bateria || 'N/A'}`)
      console.log(`   Cámara: ${p.camara || 'N/A'}`)
      console.log('')
    })

    // Verificar inventario
    console.log('📦 Verificando inventario...\n')
    const inventario = await prisma.inventario.findMany({
      where: {
        producto: { tipo: 'CELULAR' }
      },
      include: {
        producto: {
          select: { nombre: true }
        }
      },
      take: 5
    })

    if (inventario.length === 0) {
      console.log('⚠️  NO HAY INVENTARIO')
      console.log('   Ejecuta: node scripts/ensure-inventory.js\n')
    } else {
      inventario.forEach((inv, i) => {
        console.log(`${i + 1}. ${inv.producto.nombre}: ${inv.cantidad} unidades`)
      })
      console.log('')
    }

    console.log('✅ Verificación completa')

  } catch (error) {
    console.error('❌ Error:', error)
  } finally {
    await prisma.$disconnect()
  }
}

checkProducts()
