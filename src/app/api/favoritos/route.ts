import { PrismaClient } from '@prisma/client';
import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error('La variable de entorno JWT_SECRET no está definida.');
}

// Función para obtener el ID de usuario desde el token
const getUserIdFromToken = (request: Request): string | null => {
  const authHeader = request.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
    return decoded.userId;
  } catch (error) {
    return null;
  }
};

export async function GET(request: Request) {
  try {
    const userId = getUserIdFromToken(request);
    if (!userId) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const favoritos = await prisma.favorito.findMany({
      where: { clienteId: userId },
      select: { productoId: true },
    });

    const productoIds = favoritos.map((f: { productoId: string }) => f.productoId);
    return NextResponse.json(productoIds);

  } catch (error) {
    console.error('Error al obtener los favoritos:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const userId = getUserIdFromToken(request);
    if (!userId) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const { productoId } = await request.json();
    if (!productoId) {
      return NextResponse.json({ error: 'El ID del producto es requerido' }, { status: 400 });
    }

    // Verificar si el favorito ya existe
    const existingFavorite = await prisma.favorito.findUnique({
      where: {
        clienteId_productoId: {
          clienteId: userId,
          productoId: productoId,
        },
      },
    });

    if (existingFavorite) {
      // Si existe, lo eliminamos (toggle off)
      await prisma.favorito.delete({
        where: {
          clienteId_productoId: {
            clienteId: userId,
            productoId: productoId,
          },
        },
      });
      return NextResponse.json({ message: 'Favorito eliminado' });
    } else {
      // Si no existe, lo creamos (toggle on)
      await prisma.favorito.create({
        data: {
          clienteId: userId,
          productoId: productoId,
        },
      });
      return NextResponse.json({ message: 'Favorito añadido' }, { status: 201 });
    }

  } catch (error) {
    console.error('Error al procesar el favorito:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}
