import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
//error a la hora de buildear { params: { id: string } } se compara con la version next 15 promise<any> por eso se rompe
export async function GET(  request: NextRequest,  { params }: any) {
  const { id } = params;

  // The ID from the URL is a string, and our schema expects a string CUID.
  // No parsing is needed.
  if (!id) {
    return NextResponse.json({ error: 'ID de producto no proporcionado' }, { status: 400 });
  }

  try {
    const product = await prisma.producto.findUnique({
      where: { id: id }, // Use the string ID directly
    });

    if (!product) {
      return NextResponse.json(
        { error: 'Producto no encontrado' },
        { status: 404 }
      );
    }

    const transformedProduct = {
      id: product.id,
      name: product.nombre,
      brand: product.marca || 'Marca',
      model: `${product.marca || 'Marca'} ${product.nombre}`,
      price: Number(product.precio),
      originalPrice: Math.round(Number(product.precio) * 1.15),
      discount: 15,
      rating: 4.8,
      reviews: 245,
      buyers: 156,
      stock: 5, // This is a placeholder value
      badges: ['Envío gratis', 'Stock disponible'],
      images: product.imagenes && product.imagenes.length > 0 ? product.imagenes : ['/cat_1.png'],
      colors: [
        { name: product.color || 'Color principal', value: '#6B46C1', available: true },
      ],
      specifications: {
        pantalla: '6.78" AMOLED, 120Hz', // Placeholder
        procesador: 'Snapdragon', // Placeholder
        ram: product.ram || '8GB',
        almacenamiento: product.almacenamiento || '256GB',
        camara: product.camara || '108MP',
        bateria: product.bateria || '5000mAh',
        sistema: product.sistema_operativo || 'Android 14',
      },
      // Use 'descripcion' for both short and full description as per schema
      description: product.descripcion || 'Descripción no disponible.',
      full_description: product.descripcion || 'Descripción detallada no disponible.',
      benefits: [
        { icon: 'Truck', text: 'Envío gratis', color: 'text-green-600' },
        { icon: 'Shield', text: 'Garantía oficial', color: 'text-blue-600' },
        { icon: 'RotateCcw', text: '30 días para devoluciones', color: 'text-purple-600' },
      ],
    };

    return NextResponse.json(transformedProduct);
  } catch (error) {
    console.error(`Error fetching product with id: ${id}`, error);
    return NextResponse.json(
      { error: 'Error interno del servidor al obtener el producto.' },
      { status: 500 }
    );
  } finally {
    // Disconnecting after each request is not recommended in serverless environments
    // await prisma.$disconnect();
  }
}
