import { PrismaClient } from '@prisma/client';
import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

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

    // 4. Crear el nuevo cliente en la base de datos
    const nuevoCliente = await prisma.cliente.create({
      data: {
        nombre,
        email,
        dni,
        hashPassword,
        telefono: telefono || null, // Guardar null si el teléfono no se proporciona
      },
    });

    // 5. Devolver una respuesta exitosa (sin incluir datos sensibles)
    return NextResponse.json({
      message: '¡Usuario registrado exitosamente!',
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
