const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function seedBanners() {
  try {
    console.log('🎨 Creando banners de ejemplo...\n')

    // Banner 1: Oferta Principal
    const banner1 = await prisma.banner.create({
      data: {
        titulo: '🔥 Ofertas Especiales en Samsung Galaxy',
        descripcion: 'Hasta 30% de descuento en modelos seleccionados',
        imagen: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=1920&h=600&fit=crop',
        enlace: '/michiofertas',
        orden: 0,
        activo: true
      }
    })
    console.log('✅ Banner 1 creado:', banner1.titulo)

    // Banner 2: Envío Gratis
    const banner2 = await prisma.banner.create({
      data: {
        titulo: '🚚 Envío Gratis en Compras Mayores a S/. 500',
        descripcion: 'Recibe tu celular en la puerta de tu casa sin costo adicional',
        imagen: 'https://images.unsplash.com/photo-1556656793-08538906a9f8?w=1920&h=600&fit=crop',
        enlace: '/catalogo-celulares',
        orden: 1,
        activo: true
      }
    })
    console.log('✅ Banner 2 creado:', banner2.titulo)

    // Banner 3: Financiamiento
    const banner3 = await prisma.banner.create({
      data: {
        titulo: '💳 Financia tu Celular en Cuotas Sin Intereses',
        descripcion: 'Planes de 3, 6, 12, 18 y 24 meses disponibles',
        imagen: 'https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=1920&h=600&fit=crop',
        enlace: '/celular-a-cuotas',
        orden: 2,
        activo: true
      }
    })
    console.log('✅ Banner 3 creado:', banner3.titulo)

    // Banner 4: Dashboard Admin
    const banner4 = await prisma.banner.create({
      data: {
        titulo: '⚡ Panel de Administración Fonmania',
        descripcion: 'Gestiona productos, ventas, inventario y más desde nuestro dashboard',
        imagen: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1920&h=600&fit=crop',
        enlace: '/admin',
        orden: 3,
        activo: true
      }
    })
    console.log('✅ Banner 4 creado (Dashboard):', banner4.titulo)

    // Banner 5: Akinator (Programado para futuro - ejemplo)
    const banner5 = await prisma.banner.create({
      data: {
        titulo: '🎯 Encuentra tu Celular Ideal con Nuestro Asistente',
        descripcion: 'Responde 5 preguntas y te recomendamos el mejor celular para ti',
        imagen: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=1920&h=600&fit=crop',
        enlace: '/tu-celular-deseado',
        orden: 4,
        activo: false, // Inactivo por defecto
        fechaInicio: new Date('2025-11-01'),
        fechaFin: new Date('2025-12-31')
      }
    })
    console.log('✅ Banner 5 creado (programado):', banner5.titulo)

    console.log('\n🎉 ¡Banners de ejemplo creados exitosamente!')
    console.log('\n📍 Accede a:')
    console.log('   - Panel admin: http://localhost:3000/admin/banners')
    console.log('   - API pública: http://localhost:3000/api/banners')

  } catch (error) {
    console.error('❌ Error al crear banners:', error)
  } finally {
    await prisma.$disconnect()
  }
}

seedBanners()
