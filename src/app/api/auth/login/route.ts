import { PrismaClient } from '@prisma/client';
import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const prisma = new PrismaClient();

// Asegúrate de tener JWT_SECRET en tu archivo .env
const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error('La variable de entorno JWT_SECRET no está definida.');
}

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'Email y contraseña son requeridos' }, { status: 400 });
    }

    // 1. Buscar al cliente por su email
    const cliente = await prisma.cliente.findUnique({
      where: { email },
    });

    if (!cliente) {
      // Usamos un mensaje genérico para no revelar si un email existe o no
      return NextResponse.json({ error: 'Credenciales inválidas' }, { status: 401 });
    }

    // 2. Comparar la contraseña proporcionada con el hash almacenado
    const isPasswordValid = await bcrypt.compare(password, cliente.hashPassword);

    if (!isPasswordValid) {
      return NextResponse.json({ error: 'Credenciales inválidas' }, { status: 401 });
    }

    // 3. Si las credenciales son correctas, generar un token JWT
    const token = jwt.sign(
      { 
        userId: cliente.id,
        email: cliente.email,
        nombre: cliente.nombre
      },
      JWT_SECRET,
      { expiresIn: '1h' } // El token será válido por 1 hora
    );

    // 4. Enviar el token en la respuesta
    return NextResponse.json({ token });

  } catch (error) {
    console.error('Error en el proceso de login:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}
