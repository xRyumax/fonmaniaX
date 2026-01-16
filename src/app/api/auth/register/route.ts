import { PrismaClient } from '@prisma/client';
import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const prisma = new PrismaClient();

// Asegúrate de tener JWT_SECRET en tu archivo .env
const JWT_SECRET = process.env.JWT_SECRET as string;

if (!JWT_SECRET) {
  throw new Error('La variable de entorno JWT_SECRET no está definida.');
}

export async function POST(request: Request) {
  try {
    const { nombre, email, telefono, dni, password } = await request.json();

    // 1. Validar los datos de entrada
    if (!nombre || !email || !dni || !password) {
      return NextResponse.json({ error: 'Todos los campos obligatorios deben ser completados' }, { status: 400 });
    }

    // 2. Verificar si el email o DNI ya existen
    const existingUser = await prisma.cliente.findFirst({
      where: {
        OR: [
          { email: email },
          { dni: dni },
        ],
      },
    });

    if (existingUser) {
      const errorMessage = existingUser.email === email
        ? 'El correo electrónico ya está registrado.'
        : 'El DNI ya está registrado.';
      return NextResponse.json({ error: errorMessage }, { status: 409 }); // 409 Conflict
    }

    // 3. Hashear la contraseña
    const salt = await bcrypt.genSalt(10);
    const hashPassword = await bcrypt.hash(password, salt);

    // 4. Crear el nuevo cliente y, opcionalmente, su teléfono, dentro de una transacción
    const nuevoCliente = await prisma.$transaction(async (tx) => {
      const cliente = await tx.cliente.create({
        data: {
          nombre,
          email,
          dni,
          hashPassword,
        },
      });

      if (telefono) {
        await tx.clienteTelefono.create({
          data: {
            numero: telefono,
            clienteId: cliente.id,
          },
        });
      }

      return cliente;
    });

    // 5. Generar token JWT y devolverlo junto con datos públicos
    const token = jwt.sign(
      {
        userId: nuevoCliente.id,
        email: nuevoCliente.email,
        nombre: nuevoCliente.nombre,
      },
      JWT_SECRET,
      { expiresIn: '1h' }, // Igual que en /api/auth/login
    );

    return NextResponse.json({
      message: '¡Usuario registrado exitosamente!',
      token,
      user: {
        id: nuevoCliente.id,
        nombre: nuevoCliente.nombre,
        email: nuevoCliente.email,
      },
    }, { status: 201 }); // 201 Created

  } catch (error) {
    console.error('Error en el registro:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}
