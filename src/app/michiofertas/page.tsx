"use client"

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, ShoppingCart, Star, Zap, TrendingUp } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useCart } from '@/context/CartContext'

export default function MichiofertasPage() {
  const [products, setProducts] = useState<any[]>([])
  const [visibleCount, setVisibleCount] = useState(8)
  const [loading, setLoading] = useState(true)
  const { addToCart } = useCart()

  useEffect(() => {
    fetchProducts()
  }, [])

  const fetchProducts = async () => {
    try {
      const response = await fetch('/api/productos?tipo=CELULAR')
      const data = await response.json()
      
      // Filter featured/highlighted products
      const featured = data.filter((p: any) => p.meta?.flags?.destacado || p.meta?.flags?.oferta || p.meta?.flags?.popular)

      // Sort by best sellers (vendidos desc)
      const sortByTopSellers = (arr: any[]) => [...arr].sort((a, b) => {
        const av = Number(a.vendidos || a.meta?.vendidos || 0)
        const bv = Number(b.vendidos || b.meta?.vendidos || 0)
        return bv - av
      })

      // Prefer featured sorted, otherwise all sorted by vendidos
      const finalProducts = (featured.length > 0 ? sortByTopSellers(featured) : sortByTopSellers(data))
      
      setProducts(finalProducts)
      setVisibleCount(8)
    } catch (error) {
      console.error('Error fetching products:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#7100E4] via-purple-600 to-[#9333EA]">
      {/* Header */}
      <div className="bg-white/10 backdrop-blur-md border-b border-white/20">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between mb-6">
            <Button asChild variant="ghost" className="text-white hover:bg-white/20">
              <Link href="/">
                <ArrowLeft className="w-4 h-4 mr-2" /> Volver al Inicio
              </Link>
            </Button>
          </div>

          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-4">
              ⭐ Michiofertas
            </h1>
            <p className="text-xl md:text-2xl text-[#FDBD24] font-semibold mb-2">
              ¡Nuestros Celulares Destacados!
            </p>
            <p className="text-lg text-purple-100">
              Los mejores celulares seleccionados especialmente para ti
            </p>
          </motion.div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Categories */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="bg-gradient-to-br from-orange-400 to-red-500 rounded-2xl p-6 text-white"
          >
            <Zap className="w-12 h-12 mb-4" />
            <h3 className="text-2xl font-bold mb-2">Ofertas Flash</h3>
            <p className="text-white/90">Descuentos por tiempo limitado</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="bg-gradient-to-br from-yellow-400 to-orange-500 rounded-2xl p-6 text-white"
          >
            <Star className="w-12 h-12 mb-4" />
            <h3 className="text-2xl font-bold mb-2">Más Vendidos</h3>
            <p className="text-white/90">Los favoritos de nuestros clientes</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
            className="bg-gradient-to-br from-green-400 to-emerald-500 rounded-2xl p-6 text-white"
          >
            <TrendingUp className="w-12 h-12 mb-4" />
            <h3 className="text-2xl font-bold mb-2">Tendencias</h3>
            <p className="text-white/90">Lo último en tecnología móvil</p>
          </motion.div>
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4 animate-bounce">⭐</div>
            <p className="text-white text-xl">Cargando ofertas especiales...</p>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">😢</div>
            <h3 className="text-2xl font-bold text-white mb-2">
              No hay ofertas disponibles
            </h3>
            <p className="text-purple-200 mb-6">
              Vuelve pronto para ver nuestras nuevas ofertas
            </p>
            <Button asChild className="bg-[#FDBD24] hover:bg-[#ffcf4f] text-[#7100E4]">
              <Link href="/catalogo-celulares">Ver Catálogo Completo</Link>
            </Button>
          </div>
        ) : (
          <>
            <h2 className="text-3xl font-bold text-white mb-6 text-center">
              🔥 Ofertas Destacadas
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {products.slice(0, visibleCount).map((product, index) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: (index % 8) * 0.05 }}
                >
                  <Card className="bg-white/10 backdrop-blur-md border-2 border-[#FDBD24] hover:border-[#ffcf4f] transition-all duration-300 hover:scale-105 overflow-hidden relative">
                    {/* Featured Badge */}
                    <div className="absolute top-2 right-2 z-10">
                      <Badge className="bg-[#FDBD24] text-[#7100E4] font-bold">
                        ⭐ Destacado
                      </Badge>
                    </div>

                    <CardContent className="p-4">
                      {/* Product Image */}
                      <Link href={`/product/${product.id}`}>
                        <div className="relative h-48 bg-white/20 rounded-lg mb-4 overflow-hidden">
                          <Image
                            src={product.imagenes?.[0] || '/cat_1.png'}
                            alt={product.nombre}
                            fill
                            className="object-contain p-2 hover:scale-110 transition-transform duration-300"
                          />
                        </div>
                      </Link>

                      {/* Product Info */}
                      <Link href={`/product/${product.id}`}>
                        <h3 className="text-white font-semibold mb-2 line-clamp-2 hover:text-[#FDBD24] transition-colors">
                          {product.nombre}
                        </h3>
                      </Link>

                      {product.marca && (
                        <Badge className="mb-2 bg-purple-600 text-white">
                          {product.marca}
                        </Badge>
                      )}

                      {/* Price */}
                      <div className="mb-4">
                        {product.meta?.precioAnterior && (
                          <div className="text-white/60 line-through text-sm">
                            S/. {Number(product.meta.precioAnterior).toLocaleString('es-PE')}
                          </div>
                        )}
                        <div className="text-2xl font-bold text-[#FDBD24]">
                          S/. {Number(product.precio).toLocaleString('es-PE')}
                        </div>
                        {product.meta?.precioAnterior && (
                          <Badge className="bg-red-500 text-white mt-1">
                            {Math.round((1 - product.precio / product.meta.precioAnterior) * 100)}% OFF
                          </Badge>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="space-y-2">
                        <Button
                          onClick={() => addToCart({
                            id: product.id,
                            nombre: product.nombre,
                            precio: product.precio,
                            imagenes: product.imagenes
                          })}
                          className="w-full bg-[#FDBD24] hover:bg-[#ffcf4f] text-[#7100E4] font-bold"
                        >
                          <ShoppingCart className="w-4 h-4 mr-2" />
                          Añadir al Carrito
                        </Button>
                        <Button
                          asChild
                          variant="outline"
                          className="w-full border-white text-white hover:bg-white/20"
                        >
                          <Link href={`/product/${product.id}`}>
                            Ver Detalles
                          </Link>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
            {visibleCount < products.length && (
              <div className="flex justify-center mt-10">
                <button
                  onClick={() => setVisibleCount(c => c + 8)}
                  className="px-6 py-3 rounded-xl border-2 border-[#7100E4] text-[#7100E4] bg-[#f4e9ff] hover:bg-[#ead7ff] font-semibold shadow-sm"
                >
                  Ver más productos
                </button>
              </div>
            )}
          </>
        )}

        {/* CTA Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-12 bg-gradient-to-r from-[#FDBD24] to-yellow-500 rounded-2xl p-8 text-center"
        >
          <h3 className="text-3xl font-bold text-[#7100E4] mb-4">
            ¿No encontraste lo que buscabas?
          </h3>
          <p className="text-[#5d00bb] text-lg mb-6">
            Explora nuestro catálogo completo o usa nuestro asistente inteligente
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Button asChild size="lg" className="bg-[#7100E4] hover:bg-purple-700 text-white">
              <Link href="/catalogo-celulares">Ver Catálogo Completo</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-[#7100E4] text-[#7100E4] hover:bg-[#7100E4] hover:text-white">
              <Link href="/tu-celular-deseado">Encuentra Tu Celular Ideal</Link>
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
