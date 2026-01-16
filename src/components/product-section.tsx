"use client"
import { useState, useMemo, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Star, ShoppingCart, Heart, Filter, Grid, List, SlidersHorizontal } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { FilterSidebar } from '@/components/filter-sidebar'
import Image from 'next/image'
import Link from 'next/link'
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useCart } from '@/context/CartContext'

// Animation variants for staggered children
import type { Variants } from 'framer-motion';

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.04
    }
  }
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { 
    opacity: 1, 
    y: 0,
    transition: {
      type: 'spring',
      stiffness: 100,
      damping: 15
    }
  },
  hover: {
    y: -5,
    transition: { duration: 0.2 }
  }
};

export function ProductSection() {
  const { addToCart } = useCart()
  const [activeCategory, setActiveCategory] = useState("")
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [visibleCount, setVisibleCount] = useState(8)
  const [filters, setFilters] = useState({
    marcas: [] as string[],
    precioMin: 0,
    precioMax: 6179,
    camaras: [] as string[],
    modalidades: [] as string[],
    colores: [] as string[]
  })

  const [categories, setCategories] = useState<{ name: string; count: number; active: boolean }[]>([
    { name: "Todos los Celulares", count: 0, active: false },
  ])

  // Cargar productos reales desde la API y mapearlos al formato de UI
  const [products, setProducts] = useState<any[]>([])

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch('/api/productos?tipo=CELULAR')
        if (!res.ok) throw new Error('No se pudieron cargar los productos')
        const data = await res.json()
        const mapped = (data || []).map((p: any) => ({
          id: p.id, // cuid de Prisma
          name: p.nombre,
          price: Number(p.precio) || 0,
          originalPrice: Math.round((Number(p.precio) || 0) * 1.15),
          rating: 4.8,
          reviews: 120,
          buyers: 80,
          badges: ['ENVÍO GRATIS'],
          image: p.imagenes && p.imagenes.length > 0 ? p.imagenes[0] : '/cat_1.png',
          brand: p.marca || 'Genérico',
          storage: p.almacenamiento || '',
          color: p.color || 'Negro',
        }))
        setProducts(mapped)

        // Construir categorías dinámicas por marca con conteos
        const counts = new Map<string, number>()
        for (const p of mapped) {
          counts.set(p.brand, (counts.get(p.brand) || 0) + 1)
        }
        const dynamicCats = Array.from(counts.entries()).map(([name, count]) => ({
          name,
          count,
          active: activeCategory === name,
        }))
        const total = mapped.length
        setCategories([
          { name: 'Todos los Celulares', count: total, active: activeCategory === 'Todos los Celulares' },
          ...dynamicCats,
        ])
      } catch (e) {
        console.error(e)
        setProducts([])
        setCategories([{ name: 'Todos los Celulares', count: 0, active: false }])
      }
    }
    load()
  }, [])

  // Reset visible items to 8 when filters or category change
  useEffect(() => {
    setVisibleCount(8)
  }, [activeCategory, filters])

  // Filter products based on active filters
  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      // Category filter (apply only when a specific category is selected)
      if (activeCategory && activeCategory !== "Todos los Celulares" && product.brand !== activeCategory) {
        return false
      }
      
      // Brand filter
      if (filters.marcas.length > 0 && !filters.marcas.includes(product.brand)) {
        return false
      }
      
      // Price filter
      if (product.price < filters.precioMin || product.price > filters.precioMax) {
        return false
      }
      
      return true
    })
  }, [products, activeCategory, filters])

  // Ensure unique items by id to prevent duplicate keys
  const uniqueFilteredProducts = useMemo(() => {
    const map = new Map<string, any>()
    for (const p of filteredProducts) {
      if (!map.has(p.id)) map.set(p.id, p)
    }
    return Array.from(map.values())
  }, [filteredProducts])

  const handleFiltersChange = (newFilters: any) => {
    setFilters(newFilters)
  }

  const getBadgeColor = (badge: string) => {
    switch (badge) {
      case "NUEVO":
        return "bg-green-500"
      case "OFERTA":
        return "bg-red-500"
      case "ENVÍO GRATIS":
        return "bg-blue-500"
      case "POPULAR":
        return "bg-purple-500"
      default:
        return "bg-gray-500"
    }
  }

  return (
    <motion.section 
      data-section="products"
      className="py-16 px-4 bg-white rounded-lg mx-4 shadow-md"
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
      viewport={{ once: true }}
    >
      <div className="container mx-auto">
        {/* Filter Sidebar */}
        <FilterSidebar 
          isOpen={isFilterOpen} 
          onClose={() => setIsFilterOpen(false)}
          onFiltersChange={handleFiltersChange}
        />

        {/* Controls Section */}
        <motion.div 
          className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-8"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          viewport={{ once: true }}
        >
          {/* Filter Button */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: 0.2 }}
            viewport={{ once: true }}
          >
            <Button
              onClick={() => setIsFilterOpen(true)}
              className="bg-[#7100E4] text-white hover:bg-[#FDBD24] hover:text-[#7100E4] transition-all duration-300 shadow-lg hover:shadow-xl rounded-full"
            >
              <SlidersHorizontal className="h-4 w-4 mr-2" />
              Filtros Avanzados
            </Button>
          </motion.div>

          {/* View Mode Toggle */}
          <motion.div 
            className="flex gap-2"
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: 0.3 }}
            viewport={{ once: true }}
          >
            <Button
              variant={viewMode === 'grid' ? 'default' : 'secondary'}
              size="sm"
              onClick={() => setViewMode('grid')}
              className={`${viewMode === 'grid' ? 'bg-[#7100E4] text-white' : 'bg-gray-200 text-gray-700'} hover:bg-[#FDBD24] hover:text-[#7100E4] transition-all duration-300`}
            >
              <Grid className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === 'list' ? 'default' : 'secondary'}
              size="sm"
              onClick={() => setViewMode('list')}
              className={`${viewMode === 'list' ? 'bg-[#7100E4] text-white' : 'bg-gray-200 text-gray-700'} hover:bg-[#FDBD24] hover:text-[#7100E4] transition-all duration-300`}
            >
              <List className="h-4 w-4" />
            </Button>
          </motion.div>
        </motion.div>

        {/* Category Tabs */}
        <motion.div 
          className="flex flex-wrap justify-center md:justify-start gap-2 mb-8"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          viewport={{ once: true }}
        >
          {categories.map((category, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, delay: 0.1 + index * 0.05 }}
              viewport={{ once: true }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Button
                variant={activeCategory === category.name ? "default" : "secondary"}
                onClick={() => setActiveCategory(category.name)}
                className={`rounded-full ${
                  activeCategory === category.name
                    ? "bg-[#7100E4] text-white hover:bg-[#FDBD24] hover:text-[#7100E4]"
                    : "bg-gray-200 text-black hover:bg-[#FDBD24] hover:text-[#7100E4]"
                } transition-all duration-300 shadow-lg hover:shadow-xl`}
              >
                {category.name} <span className="ml-2 text-sm opacity-80">{category.count} productos</span>
              </Button>
            </motion.div>
          ))}
        </motion.div>

        {/* Filter/Sort Bar */}
        <motion.div 
          className="flex flex-col sm:flex-row justify-between items-center mb-8 p-4 bg-gray-50 rounded-lg border border-gray-200"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.3 }}
          viewport={{ once: true }}
        >
          <div className="flex items-center mb-4 sm:mb-0 gap-2">
            <Filter className="text-[#7100E4] h-5 w-5" />
            <span className="font-semibold text-black">Ordenar por:</span>
            <Select defaultValue="bestsellers">
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="bestsellers">Más vendidos</SelectItem>
                <SelectItem value="price-low">Precio: Menor a Mayor</SelectItem>
                <SelectItem value="price-high">Precio: Mayor a Menor</SelectItem>
                <SelectItem value="newest">Novedades</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="text-gray-600">
            <span className="font-semibold text-black">{uniqueFilteredProducts.length} productos</span> encontrados
          </div>
        </motion.div>

        {/* Product Grid */}
        <motion.div 
          className={`grid gap-6 ${
            viewMode === 'grid' 
              ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' 
              : 'grid-cols-1'
          }`}
          variants={containerVariants}
          initial="hidden"
          animate="show"
          viewport={{ once: true, margin: "-50px" }}
        >
          {uniqueFilteredProducts.slice(0, visibleCount).map((product, index) => (
            <motion.div
              key={`${product.id}-${index}`}
              variants={itemVariants}
              whileHover="hover"
              className="group"
            >
              <Link href={`/product/${product.id.toString()}`}>
                <Card className="h-full shadow-lg hover:shadow-xl transition-all duration-300 border-0 bg-white group-hover:bg-gradient-to-br group-hover:from-white group-hover:to-purple-50 cursor-pointer">
                  <CardContent className="p-6 flex flex-col h-full">
                    <div className="flex flex-col h-full">
                      {/* Badges */}
                      <div className="flex flex-wrap gap-1 mb-3 min-h-[2rem]">
                        {product.badges.map((badge: string, badgeIndex: number) => (
                          <motion.div
                            key={`${badge}-${badgeIndex}`}
                            initial={{ opacity: 0, scale: 0.8 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            transition={{ delay: badgeIndex * 0.1 }}
                            viewport={{ once: true, margin: "-20px" }}
                          >
                            <Badge 
                              className={`text-xs px-2 py-1 text-white font-medium ${getBadgeColor(badge)} transition-all duration-200`}
                            >
                              {badge}
                            </Badge>
                          </motion.div>
                        ))}
                      </div>

                      {/* Product Image */}
                      <motion.div 
                        className="relative h-48 mb-4 bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg overflow-hidden group-hover:from-purple-50 group-hover:to-purple-100 transition-all duration-300"
                        initial={{ opacity: 0, scale: 0.9 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        transition={{ 
                          type: 'spring',
                          stiffness: 200,
                          damping: 20
                        }}
                        viewport={{ once: true, margin: "-20px" }}
                        whileHover={{ scale: 1.02 }}
                      >
                        <Image
                          src={product.image}
                          alt={product.name}
                          fill
                          className="object-contain p-4 group-hover:scale-105 transition-transform duration-300"
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        />
                        
                        {/* Favorite Button */}
                        <motion.button
                          className="absolute top-2 right-2 p-2 bg-white/80 backdrop-blur-sm rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-white hover:scale-110"
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={(e) => {
                            e.preventDefault()
                            e.stopPropagation()
                            // Handle favorite logic here
                          }}
                        >
                          <Heart className="h-4 w-4 text-gray-600 hover:text-red-500 transition-colors" />
                        </motion.button>
                      </motion.div>

                      {/* Product Info */}
                      <motion.h3 
                        className="font-semibold text-gray-800 mb-2 text-center group-hover:text-[#7100E4] transition-colors duration-200 line-clamp-2"
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        viewport={{ once: true, margin: "-20px" }}
                      >
                        {product.name}
                      </motion.h3>

                      {/* Rating */}
                      <motion.div 
                        className="flex items-center justify-center gap-2 mb-3"
                        initial={{ opacity: 0, y: 5 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.15 }}
                        viewport={{ once: true, margin: "-20px" }}
                      >
                        <div className="flex items-center">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`h-4 w-4 ${
                                i < Math.floor(product.rating)
                                  ? 'text-yellow-400 fill-current'
                                  : 'text-gray-300'
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-sm text-gray-600">({product.reviews})</span>
                      </motion.div>

                      {/* Price */}
                      <div className="text-center mb-2 mt-auto">
                        <motion.div 
                          className="text-xl font-bold text-[#7100E4]"
                          initial={{ opacity: 0, y: 10 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          transition={{ 
                            type: 'spring',
                            stiffness: 300,
                            damping: 15
                          }}
                          viewport={{ once: true, margin: "-20px" }}
                          whileHover={{ scale: 1.05 }}
                        >
                          S/. {product.price.toLocaleString('es-PE')}
                        </motion.div>
                        <motion.div 
                          className="text-gray-500 line-through text-sm"
                          initial={{ opacity: 0, y: 5 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.1 }}
                          viewport={{ once: true, margin: "-20px" }}
                        >
                          S/. {product.originalPrice.toLocaleString('es-PE')}
                        </motion.div>
                      </div>

                      <motion.p 
                        className="text-gray-600 text-sm text-center mb-4"
                        initial={{ opacity: 0, y: 5 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        viewport={{ once: true, margin: "-20px" }}
                      >
                        {product.buyers.toLocaleString('es-PE')} compraron
                      </motion.p>

                      {/* Add to Cart Button */}
                      <motion.div
                        className="mt-auto space-y-2"
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.25 }}
                        viewport={{ once: true, margin: "-20px" }}
                      >
                        <Button 
                          className="w-full bg-[#7100E4] hover:bg-[#5A00B8] transition-colors"
                          size="sm"
                          onClick={(e) => {
                            e.preventDefault()
                            e.stopPropagation()
                            addToCart({ id: product.id, nombre: product.name, precio: product.price, imagenes: [product.image] })
                          }}
                        >
                          <ShoppingCart className="mr-2 h-4 w-4" />
                          Agregar al carrito
                        </Button>
                        
                        <Button 
                          variant="outline" 
                          className="w-full border-[#7100E4] text-[#7100E4] hover:bg-[#F3E8FF]"
                          size="sm"
                          onClick={(e) => {
                            e.preventDefault()
                            e.stopPropagation()
                            // Handle favorite logic here
                          }}
                        >
                          <Heart className="mr-2 h-4 w-4" />
                          Favorito
                        </Button>
                      </motion.div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          ))}
        </motion.div>

        {/* Load More Button */}
        {visibleCount < uniqueFilteredProducts.length && (
          <div className="mt-12 text-center">
            <Button 
              onClick={() => setVisibleCount(c => c + 8)}
              variant="outline" 
              className="border-2 border-[#7100E4] text-[#7100E4] hover:bg-[#F3E8FF] px-8 py-6 text-base"
            >
              Ver más productos
            </Button>
          </div>
        )}

        {/* Filter Sidebar */}
        <FilterSidebar 
          isOpen={isFilterOpen} 
          onClose={() => setIsFilterOpen(false)}
          onFiltersChange={(newFilters) => setFilters(newFilters)}
        />
      </div>
    </motion.section>
  )
}

function getBadgeColor(badge: string): string {
  switch (badge) {
    case 'NUEVO':
      return 'bg-green-500 hover:bg-green-600';
    case 'OFERTA':
      return 'bg-red-500 hover:bg-red-600';
    case 'ENVÍO GRATIS':
      return 'bg-blue-500 hover:bg-blue-600';
    case 'POPULAR':
      return 'bg-purple-500 hover:bg-purple-600';
    default:
      return 'bg-gray-500 hover:bg-gray-600';
  }
}
