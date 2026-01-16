"use client"

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Search, Filter, ArrowLeft, ShoppingCart } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useCart } from '@/context/CartContext'

export default function CatalogoCelularesPage() {
  const [products, setProducts] = useState<any[]>([])
  const [filteredProducts, setFilteredProducts] = useState<any[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [priceRange, setPriceRange] = useState('all')
  const [brandFilter, setBrandFilter] = useState('all')
  const [sortBy, setSortBy] = useState<'top_sellers' | 'price_asc' | 'price_desc' | 'newest'>('top_sellers')
  const [visibleCount, setVisibleCount] = useState(8)
  const [loading, setLoading] = useState(true)
  const { addToCart } = useCart()

  useEffect(() => {
    fetchProducts()
  }, [])

  useEffect(() => {
    filterProducts()
    setVisibleCount(8)
  }, [searchTerm, priceRange, brandFilter, sortBy, products])

  const fetchProducts = async () => {
    try {
      const response = await fetch('/api/productos?tipo=CELULAR')
      const data = await response.json()
      setProducts(data)
      setFilteredProducts(data)
    } catch (error) {
      console.error('Error fetching products:', error)
    } finally {
      setLoading(false)
    }
  }

  const filterProducts = () => {
    let filtered = [...products]

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(p => 
        p.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.marca?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    // Price range filter
    if (priceRange !== 'all') {
      const [min, max] = priceRange.split('-').map(Number)
      filtered = filtered.filter(p => {
        const price = Number(p.precio)
        return max ? (price >= min && price <= max) : price >= min
      })
    }

    // Brand filter
    if (brandFilter !== 'all') {
      filtered = filtered.filter(p => 
        p.marca?.toLowerCase() === brandFilter.toLowerCase()
      )
    }

    // Sorting
    const sorted = [...filtered].sort((a, b) => {
      if (sortBy === 'top_sellers') {
        const av = Number(a.vendidos || a.meta?.vendidos || 0)
        const bv = Number(b.vendidos || b.meta?.vendidos || 0)
        return bv - av
      }
      if (sortBy === 'price_asc') return Number(a.precio) - Number(b.precio)
      if (sortBy === 'price_desc') return Number(b.precio) - Number(a.precio)
      if (sortBy === 'newest') {
        const ad = new Date(a.creadoEn || 0).getTime()
        const bd = new Date(b.creadoEn || 0).getTime()
        return bd - ad
      }
      return 0
    })

    setFilteredProducts(sorted)
  }

  const brands = Array.from(new Set(products.map(p => p.marca).filter(Boolean)))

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

          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            📱 Catálogo de Celulares
          </h1>
          <p className="text-xl text-purple-100">
            Explora todos nuestros celulares disponibles
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Filters */}
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 mb-8 border border-white/20">
          <div className="grid md:grid-cols-4 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/60 w-5 h-5" />
              <Input
                type="text"
                placeholder="Buscar celular..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-white/20 border-white/30 text-white placeholder:text-white/60"
              />
            </div>

            {/* Price Range */}
            <select
              value={priceRange}
              onChange={(e) => setPriceRange(e.target.value)}
              className="px-4 py-2 rounded-lg bg-white/20 border border-white/30 text-white"
            >
              <option value="all">Todos los precios</option>
              <option value="0-800">Hasta S/. 800</option>
              <option value="800-1500">S/. 800 - S/. 1,500</option>
              <option value="1500-3000">S/. 1,500 - S/. 3,000</option>
              <option value="3000-10000">Más de S/. 3,000</option>
            </select>

            {/* Brand Filter */}
            <select
              value={brandFilter}
              onChange={(e) => setBrandFilter(e.target.value)}
              className="px-4 py-2 rounded-lg bg-white/20 border border-white/30 text-white"
            >
              <option value="all">Todas las marcas</option>
              {brands.map(brand => (
                <option key={brand} value={brand}>{brand}</option>
              ))}
            </select>

            {/* Sort By */}
            <div className="flex items-center gap-2">
              <span className="text-white/80 text-sm">Ordenar por:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="flex-1 px-4 py-2 rounded-lg bg-white/20 border border-white/30 text-white"
              >
                <option value="top_sellers">Más vendidos</option>
                <option value="price_asc">Precio: menor a mayor</option>
                <option value="price_desc">Precio: mayor a menor</option>
                <option value="newest">Novedades</option>
              </select>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between text-white">
            <p className="text-sm">
              {filteredProducts.length} productos encontrados
            </p>
            {(searchTerm || priceRange !== 'all' || brandFilter !== 'all') && (
              <Button
                onClick={() => {
                  setSearchTerm('')
                  setPriceRange('all')
                  setBrandFilter('all')
                  setSortBy('top_sellers')
                }}
                variant="ghost"
                size="sm"
                className="text-white hover:bg-white/20"
              >
                Limpiar filtros
              </Button>
            )}
          </div>
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4 animate-bounce">📱</div>
            <p className="text-white text-xl">Cargando productos...</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">😢</div>
            <h3 className="text-2xl font-bold text-white mb-2">
              No se encontraron productos
            </h3>
            <p className="text-purple-200 mb-6">
              Intenta ajustar los filtros de búsqueda
            </p>
            <Button
              onClick={() => {
                setSearchTerm('')
                setPriceRange('all')
                setBrandFilter('all')
              }}
              className="bg-[#FDBD24] hover:bg-[#ffcf4f] text-[#7100E4]"
            >
              Ver todos los productos
            </Button>
          </div>
        ) : (
          <>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.slice(0, visibleCount).map((product, index) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: (index % 8) * 0.05 }}
              >
                <Card className="bg-white/10 backdrop-blur-md border-white/20 hover:border-[#FDBD24] transition-all duration-300 hover:scale-105 overflow-hidden">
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

                    <div className="text-2xl font-bold text-[#FDBD24] mb-4">
                      S/. {Number(product.precio).toLocaleString('es-PE')}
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
                        className="w-full bg-[#FDBD24] hover:bg-[#ffcf4f] text-[#7100E4]"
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
          {visibleCount < filteredProducts.length && (
            <div className="flex justify-center mt-10">
              <button
                onClick={() => setVisibleCount((c) => c + 8)}
                className="px-6 py-3 rounded-xl border-2 border-[#7100E4] text-[#7100E4] bg-[#f4e9ff] hover:bg-[#ead7ff] font-semibold shadow-sm"
              >
                Ver más productos
              </button>
            </div>
          )}
          </>
        )}
      </div>
    </div>
  )
}
