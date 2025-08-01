// prisma/seed.js
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const bcrypt = require('bcryptjs');

async function main() {
  // Proveedores
  const proveedor = await prisma.proveedor.upsert({
    where: { nombre: 'Proveedor Ejemplo' },
    update: {},
    create: {
      nombre: 'Proveedor Ejemplo',
      infoContacto: 'proveedor@ejemplo.com',
    },
  });

  // Productos
  const producto = await prisma.producto.upsert({
    where: { codigoModelo: 'M770' },
    update: {},
    create: {
      codigoModelo: 'M770',
      nombre: 'Samsung A55',
      descripcion: 'Celular de ejemplo',
      precio: 1200.00,
      imagenes: ['https://via.placeholder.com/150'],
      proveedor: { connect: { id: proveedor.id } },
    },
  });

  // Tienda
  const tienda = await prisma.tienda.upsert({
    where: { nombre: 'Tienda Central' },
    update: {},
    create: {
      nombre: 'Tienda Central',
      direccion: 'Av. Principal 123',
    },
  });

  // InventarioTienda (no tiene campo único, usar createMany con skipDuplicates)
  await prisma.inventarioTienda.createMany({
    data: [{
      cantidad: 10,
      productoId: producto.id,
      tiendaId: tienda.id,
    }],
    skipDuplicates: true,
  });

  // Usuario (empleado)
  const usuario = await prisma.usuario.upsert({
    where: { email: 'admin@fonmania.com' },
    update: {},
    create: {
      nombre: 'Luis Admin',
      email: 'admin@fonmania.com',
      hashPassword: 'hashfalso', // Cambia por un hash real en producción
      rol: 'ADMIN',
      tienda: { connect: { id: tienda.id } },
    },
  });

  // Cliente
  const hashPassword = await bcrypt.hash('123456', 10);
  const cliente = await prisma.cliente.upsert({
    where: { email: 'juan@correo.com' },
    update: { hashPassword },
    create: {
      nombre: 'Juan Pérez',
      email: 'juan@correo.com',
      telefono: '987654321',
      dni: '12345678',
      hashPassword,
    },
  });

  // Venta (no tiene campo único, usar createMany con skipDuplicates)
  const venta = await prisma.venta.upsert({
    where: { id: 'seed-venta-1' }, // Usar un id fijo para el seed
    update: {},
    create: {
      id: 'seed-venta-1',
      montoTotal: 1200.00,
      estado: 'PAGADO',
      cliente: { connect: { id: cliente.id } },
      vendedor: { connect: { id: usuario.id } },
      tienda: { connect: { id: tienda.id } },
    },
  });

  // ItemVenta (no tiene campo único, usar createMany con skipDuplicates)
  await prisma.itemVenta.createMany({
    data: [{
      ventaId: venta.id,
      productoId: producto.id,
      cantidad: 1,
      precioAlVender: 1200.00,
    }],
    skipDuplicates: true,
  });

  // SolicitudCredito (usar upsert por ventaId único)
  await prisma.solicitudCredito.upsert({
    where: { ventaId: venta.id },
    update: {},
    create: {
      empresaFinanciera: 'PayJoy',
      estado: 'APROBADO',
      montoFinanciado: 800.00,
      cuotaInicial: 400.00,
      numeroCuotas: 6,
      venta: { connect: { id: venta.id } },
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