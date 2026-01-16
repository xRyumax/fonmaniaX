"use client";

import { useState, useEffect } from 'react';
import { useCart } from '@/context/CartContext';
import { Heart, ShoppingCart } from 'lucide-react';

// Definimos un tipo para los productos para mejorar la seguridad del código
interface Producto {
  id: string;
  nombre: string;
  precio: number;
  imagenes: string[];
}

export default function DashboardPage() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [favoritos, setFavoritos] = useState<Set<string>>(new Set()); // Usamos un Set para búsquedas rápidas
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { addToCart } = useCart();

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        if (!token) {
          setError("No estás autenticado.");
          return;
        }

        // Hacemos las llamadas a la API en paralelo para más eficiencia
        const [productosRes, favoritosRes] = await Promise.all([
          fetch('/api/productos'),
          fetch('/api/favoritos', {
            headers: { 'Authorization': `Bearer ${token}` }
          })
        ]);

        if (!productosRes.ok) throw new Error('Error al cargar los productos');
        if (!favoritosRes.ok) throw new Error('Error al cargar los favoritos');

        const productosData = await productosRes.json();
        const favoritosData = await favoritosRes.json(); // Array de IDs

        setProductos(productosData);
        setFavoritos(new Set(favoritosData)); // Inicializamos el Set

      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  const handleToggleFavorite = async (productoId: string) => {
    const token = localStorage.getItem('token');
    if (!token) {
      alert('Debes iniciar sesión para añadir a favoritos.');
      return;
    }

    // Actualización optimista de la UI
    const newFavoritos = new Set(favoritos);
    const originalFavoritos = new Set(favoritos);
    if (newFavoritos.has(productoId)) {
      newFavoritos.delete(productoId);
    } else {
      newFavoritos.add(productoId);
    }
    setFavoritos(newFavoritos);

    // Llamada a la API
    try {
      const res = await fetch('/api/favoritos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ productoId }),
      });

      if (!res.ok) throw new Error('No se pudo actualizar el favorito.');

    } catch (error) {
      console.error(error);
      // Si la API falla, revertimos el cambio en la UI
      setFavoritos(originalFavoritos);
      alert('Hubo un error al guardar tu favorito. Inténtalo de nuevo.');
    }
  };

  if (loading) return <div className="text-center mt-10">Cargando productos...</div>;
  if (error) return <div className="text-center mt-10 text-red-500">Error: {error}</div>;

  return (
    <div className="container mx-auto p-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Nuestros Productos</h1>
        <p className="text-gray-600">Descubre nuestra selección de {productos.length} productos destacados</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {productos.map((producto) => {
          const isFavorito = favoritos.has(producto.id);
          return (
            <div key={producto.id} className="border rounded-lg shadow-lg overflow-hidden">
              <img 
                src={producto.imagenes[0] || '/icono.png'}
                alt={producto.nombre}
                className="w-full h-48 object-cover"
              />
              <div className="p-4">
                <h2 className="text-lg font-semibold truncate">{producto.nombre}</h2>
                <p className="text-gray-700 mt-1">S/ {Number(producto.precio).toFixed(2)}</p>
                <div className="flex justify-between items-center mt-4">
                  <button 
                    onClick={() => handleToggleFavorite(producto.id)}
                    className={`transition-colors ${isFavorito ? 'text-red-500' : 'text-gray-500 hover:text-red-500'}`}
                    title={isFavorito ? 'Quitar de favoritos' : 'Añadir a favoritos'}
                  >
                    <Heart size={24} fill={isFavorito ? 'currentColor' : 'none'} />
                  </button>
                  <button 
                    onClick={() => addToCart(producto)}
                    className="bg-blue-600 text-white px-4 py-2 rounded-full flex items-center gap-2 hover:bg-blue-700 transition-colors"
                    title="Añadir al carrito"
                  >
                    <ShoppingCart size={20} />
                    <span>Añadir</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
