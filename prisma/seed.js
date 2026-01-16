// prisma/seed.js
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const bcrypt = require('bcryptjs');

async function main() {
  // Proveedor
  const proveedor = await prisma.proveedor.upsert({
    where: { nombre: 'Proveedor Ejemplo' },
    update: {},
    create: {
      nombre: 'Proveedor Ejemplo',
      infoContacto: 'proveedor@ejemplo.com',
    },
  });

  // Tienda (telefono es requerido) - nombre no es único, usar findFirst + create
  let tienda = await prisma.tienda.findFirst({ where: { nombre: 'Tienda Central' } })
  if (!tienda) {
    tienda = await prisma.tienda.create({
      data: {
        nombre: 'Tienda Central',
        direccion: 'Av. Principal 123',
        telefono: '012345678',
        horario: '9:00-18:00',
      },
    })
  }

  // Usuario ADMIN (hash real)
  const adminHash = await bcrypt.hash('123456', 10);
  const usuario = await prisma.usuario.upsert({
    where: { email: 'admin@fonmania.com' },
    update: { hashPassword: adminHash, rol: 'ADMIN', activo: true, tiendaId: tienda.id },
    create: {
      nombre: 'Luis Admin',
      email: 'admin@fonmania.com',
      hashPassword: adminHash,
      rol: 'ADMIN',
      tienda: { connect: { id: tienda.id } },
    },
  });

  // Cliente (dni requerido)
  const customerHash = await bcrypt.hash('123456', 10);
  const cliente = await prisma.cliente.upsert({
    where: { email: 'juan@correo.com' },
    update: { hashPassword: customerHash },
    create: {
      nombre: 'Juan Pérez',
      email: 'juan@correo.com',
      dni: '12345678',
      hashPassword: customerHash,
    },
  });

  // Producto (marca y tipo requeridos)
  const producto = await prisma.producto.upsert({
    where: { codigoModelo: 'M770' },
    update: {},
    create: {
      codigoModelo: 'M770',
      nombre: 'Samsung Galaxy A55',
      descripcion: 'Celular de ejemplo para seed',
      marca: 'Samsung',
      precio: 1200.0,
      imagenes: ['https://via.placeholder.com/300x300.png?text=Samsung+A55'],
      tipo: 'CELULAR',
      Proveedor: { connect: { id: proveedor.id } },
    },
  });

  // Inventario (compuesto por productoId+tiendaId)
  await prisma.inventario.upsert({
    where: { productoId_tiendaId: { productoId: producto.id, tiendaId: tienda.id } },
    update: { cantidad: 10 },
    create: {
      productoId: producto.id,
      tiendaId: tienda.id,
      cantidad: 10,
      stockMinimo: 2,
    },
  });

  // Venta básica (enum EstadoVenta válido, método de pago y esOnline requeridos)
  const venta = await prisma.venta.upsert({
    where: { id: 'seed-venta-1' },
    update: {},
    create: {
      id: 'seed-venta-1',
      montoTotal: 1200.0,
      estado: 'COMPLETADA',
      metodoPago: 'EFECTIVO',
      esOnline: true,
      cliente: { connect: { id: cliente.id } },
      vendedor: { connect: { id: usuario.id } },
      tienda: { connect: { id: tienda.id } },
    },
  });

  // ItemVenta
  await prisma.itemVenta.create({
    data: {
      ventaId: venta.id,
      productoId: producto.id,
      cantidad: 1,
      precioUnitario: 1200.0,
      descuento: 0,
    },
  });

  // Credito opcional
  await prisma.credito.upsert({
    where: { ventaId: venta.id },
    update: {},
    create: {
      ventaId: venta.id,
      montoFinanciado: 800.0,
      cuotaInicial: 400.0,
      numeroCuotas: 6,
      tasaInteres: 5.0,
    },
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });