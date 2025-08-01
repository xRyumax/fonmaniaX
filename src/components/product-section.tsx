"use client"
import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { Star, ShoppingCart, Heart, Filter, Grid, List, SlidersHorizontal } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { FilterSidebar } from '@/components/filter-sidebar'
import Image from 'next/image'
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
  const [activeCategory, setActiveCategory] = useState("Celulares")
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [filters, setFilters] = useState({
    marcas: [] as string[],
    precioMin: 0,
    precioMax: 6179,
    camaras: [] as string[],
    modalidades: [] as string[],
    colores: [] as string[]
  })

  const categories = [
    { name: "Todos los Celulares", count: 152, active: activeCategory === "Todos los Celulares" },
    { name: "iPhone", count: 45, active: activeCategory === "iPhone" },
    { name: "Samsung", count: 38, active: activeCategory === "Samsung" },
    { name: "Xiaomi", count: 32, active: activeCategory === "Xiaomi" },
    { name: "Huawei", count: 25, active: activeCategory === "Huawei" },
    { name: "Motorola", count: 12, active: activeCategory === "Motorola" },
  ]

  const products = [
    // iPhone Series
    {
      id: 1,
      name: "iPhone 15 Pro Max 256GB",
      price: 4299,
      originalPrice: 4599,
      rating: 4.8,
      reviews: 245,
      buyers: 156,
      badges: ["NUEVO", "OFERTA", "ENVÍO GRATIS"],
      image: "/cat_1.png",
      brand: "Apple",
      storage: "256GB",
      color: "Titanio Natural"
    },
    {
      id: 2,
      name: "iPhone 15 Pro 128GB",
      price: 3799,
      originalPrice: 4099,
      rating: 4.8,
      reviews: 198,
      buyers: 142,
      badges: ["NUEVO", "OFERTA"],
      image: "/cat_2.png",
      brand: "Apple",
      storage: "128GB",
      color: "Azul Titanio"
    },
    {
      id: 3,
      name: "iPhone 14 Pro Max 256GB",
      price: 3599,
      originalPrice: 3899,
      rating: 4.7,
      reviews: 312,
      buyers: 203,
      badges: ["POPULAR", "ENVÍO GRATIS"],
      image: "/cat_3.png",
      brand: "Apple",
      storage: "256GB",
      color: "Morado Profundo"
    },
    {
      id: 4,
      name: "iPhone 14 128GB",
      price: 2899,
      originalPrice: 3199,
      rating: 4.7,
      reviews: 203,
      buyers: 187,
      badges: ["POPULAR", "ENVÍO GRATIS"],
      image: "/Fon.png",
      brand: "Apple",
      storage: "128GB",
      color: "Azul"
    },
    {
      id: 5,
      name: "iPhone 13 128GB",
      price: 2299,
      originalPrice: 2599,
      rating: 4.6,
      reviews: 456,
      buyers: 298,
      badges: ["POPULAR", "OFERTA"],
      image: "/Max.png",
      brand: "Apple",
      storage: "128GB",
      color: "Rosa"
    },
    {
      id: 6,
      name: "iPhone 12 64GB",
      price: 1899,
      originalPrice: 2199,
      rating: 4.5,
      reviews: 567,
      buyers: 423,
      badges: ["OFERTA", "ENVÍO GRATIS"],
      image: "/Nia.png",
      brand: "Apple",
      storage: "64GB",
      color: "Negro"
    },
    
    // Samsung Galaxy Series
    {
      id: 7,
      name: "Samsung Galaxy S24 Ultra 512GB",
      price: 3899,
      originalPrice: 4199,
      rating: 4.7,
      reviews: 189,
      buyers: 134,
      badges: ["NUEVO", "OFERTA", "ENVÍO GRATIS"],
      image: "/cat_1.png",
      brand: "Samsung",
      storage: "512GB",
      color: "Titanio Gris"
    },
    {
      id: 8,
      name: "Samsung Galaxy S23+ 256GB",
      price: 3299,
      originalPrice: 3599,
      rating: 4.6,
      reviews: 156,
      buyers: 98,
      badges: ["NUEVO", "POPULAR"],
      image: "/cat_2.png",
      brand: "Samsung",
      storage: "256GB",
      color: "Violeta"
    },
    {
      id: 9,
      name: "Samsung Galaxy S23 128GB",
      price: 2799,
      originalPrice: 3099,
      rating: 4.5,
      reviews: 234,
      buyers: 167,
      badges: ["NUEVO", "OFERTA"],
      image: "/cat_3.png",
      brand: "Samsung",
      storage: "128GB",
      color: "Amarillo"
    },
    {
      id: 10,
      name: "Samsung Galaxy Z Flip 5 256GB",
      price: 1299,
      originalPrice: 1499,
      rating: 4.4,
      reviews: 345,
      buyers: 278,
      badges: ["POPULAR", "ENVÍO GRATIS"],
      image: "/Fon.png",
      catName: "Fon Pro",
      brand: "Samsung",
      storage: "256GB",
      color: "Azul Hielo"
    },
    {
      id: 11,
      name: "Samsung Galaxy Z Fold 5 512GB",
      price: 999,
      originalPrice: 1199,
      rating: 4.3,
      reviews: 289,
      buyers: 234,
      badges: ["OFERTA", "ENVÍO GRATIS"],
      image: "/Max.png",
      catName: "Max Pro",
      brand: "Samsung",
      storage: "512GB",
      color: "Negro"
    },
    {
      id: 12,
      name: "Samsung Galaxy A55 5G 256GB",
      price: 799,
      originalPrice: 999,
      rating: 4.2,
      reviews: 198,
      buyers: 156,
      badges: ["OFERTA"],
      image: "/Nia.png",
      catName: "Nia Pro",
      brand: "Samsung",
      storage: "256GB",
      color: "Lila"
    },
    
    // Xiaomi Series
    {
      id: 13,
      name: "Xiaomi 14 Ultra 512GB",
      price: 2299,
      originalPrice: 2599,
      rating: 4.6,
      reviews: 167,
      buyers: 98,
      badges: ["NUEVO", "OFERTA", "ENVÍO GRATIS"],
      image: "/cat_1.png",
      catName: "Fon",
      brand: "Xiaomi",
      storage: "256GB",
      color: "Negro"
    },
    {
      id: 14,
      name: "Xiaomi 13T Pro 1TB",
      price: 1899,
      originalPrice: 2199,
      rating: 4.5,
      reviews: 234,
      buyers: 178,
      badges: ["POPULAR", "OFERTA"],
      image: "/cat_2.png",
      catName: "Max",
      brand: "Xiaomi",
      storage: "256GB",
      color: "Verde"
    },
    {
      id: 15,
      name: "Redmi Note 13 Pro+ 5G 512GB",
      price: 899,
      originalPrice: 1099,
      rating: 4.4,
      reviews: 456,
      buyers: 345,
      badges: ["POPULAR", "ENVÍO GRATIS"],
      image: "/cat_3.png",
      catName: "Nia",
      brand: "Xiaomi",
      storage: "256GB",
      color: "Azul"
    },
    {
      id: 16,
      name: "Redmi Note 12 128GB",
      price: 649,
      originalPrice: 799,
      rating: 4.3,
      reviews: 567,
      buyers: 423,
      badges: ["OFERTA", "ENVÍO GRATIS"],
      image: "/Fon.png",
      catName: "Fon Pro",
      brand: "Xiaomi",
      storage: "128GB",
      color: "Gris"
    },
    
    // Huawei Series
    {
      id: 17,
      name: "Huawei Pura 70 Ultra 512GB",
      price: 2799,
      originalPrice: 3099,
      rating: 4.6,
      reviews: 123,
      buyers: 89,
      badges: ["NUEVO", "OFERTA"],
      image: "/Max.png",
      catName: "Max Pro",
      brand: "Huawei",
      storage: "256GB",
      color: "Dorado"
    },
    {
      id: 18,
      name: "Huawei Mate X3 512GB",
      price: 1299,
      originalPrice: 1499,
      rating: 4.4,
      reviews: 198,
      buyers: 134,
      badges: ["POPULAR"],
      image: "/Nia.png",
      catName: "Nia Pro",
      brand: "Huawei",
      storage: "128GB",
      color: "Verde"
    },
    
    // Motorola Series
    {
      id: 19,
      name: "Motorola Edge 50 Ultra 1TB",
      price: 1799,
      originalPrice: 2099,
      rating: 4.5,
      reviews: 156,
      buyers: 112,
      badges: ["OFERTA", "ENVÍO GRATIS"],
      image: "/cat_1.png",
      catName: "Fon",
      brand: "Motorola",
      storage: "256GB",
      color: "Azul"
    },
    {
      id: 20,
      name: "Motorola G84 5G 256GB",
      price: 899,
      originalPrice: 1099,
      rating: 4.3,
      reviews: 234,
      buyers: 189,
      badges: ["POPULAR", "OFERTA"],
      image: "/cat_2.png",
      catName: "Max",
      brand: "Motorola",
      storage: "256GB",
      color: "Negro"
    },
    {
      id: 21,
      name: "Motorola Moto G54 5G 128GB",
      price: 599,
      originalPrice: 749,
      rating: 4.2,
      reviews: 345,
      buyers: 267,
      badges: ["OFERTA"],
      image: "/cat_3.png",
      catName: "Nia",
      brand: "Motorola",
      storage: "128GB",
      color: "Azul"
    }
  ]

  // Filter products based on active filters
  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      // Category filter
      if (activeCategory !== "Todos los Celulares" && product.brand !== activeCategory) {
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
                variant={category.active ? "default" : "secondary"}
                onClick={() => setActiveCategory(category.name)}
                className={`rounded-full ${
                  category.active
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
            <span className="font-semibold text-black">{filteredProducts.length} productos</span> encontrados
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
          {filteredProducts.map((product, index) => (
            <motion.div
              key={`${product.name}-${index}`}
              variants={itemVariants}
              className="h-full"
              whileHover="hover"
              viewport={{ once: true }}
            >
              <Card className="h-full hover:shadow-2xl transition-all duration-300 border-2 hover:border-[#7100E4]/30 bg-gradient-to-br from-white to-gray-50 flex flex-col">
                <CardContent className="p-4 flex-1 flex flex-col">
                  {/* Badges */}
                  <div className="flex flex-wrap gap-1 mb-3">
                    {product.badges.map((badge, badgeIndex) => (
                      <motion.div
                        key={badgeIndex}
                        initial={{ scale: 0, opacity: 0 }}
                        whileInView={{ scale: 1, opacity: 1 }}
                        transition={{ 
                          type: 'spring',
                          stiffness: 500,
                          damping: 30,
                          delay: 0.05 * badgeIndex
                        }}
                        viewport={{ once: true, margin: "-20px" }}
                        whileHover={{ scale: 1.1, y: -2 }}
                      >
                        <Badge className={`${getBadgeColor(badge)} text-white text-xs font-bold`}>
                          {badge}
                        </Badge>
                      </motion.div>
                    ))}
                  </div>

                  {/* Product Image */}
                  <motion.div 
                    className="aspect-square mb-4 bg-gradient-to-br from-[#7100E4]/10 to-[#FDBD24]/10 rounded-lg flex items-center justify-center overflow-hidden"
                    whileHover={{ scale: 1.03 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 10 }}
                  >
                    <motion.img
                      src={product.image}
                      alt={`${product.name} - Celular`}
                      className="w-3/4 h-3/4 object-contain"
                      initial={{ opacity: 0, scale: 0.9 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true, margin: "-50px" }}
                      transition={{
                        duration: 0.3,
                        ease: "easeOut"
                      }}
                      whileHover={{
                        scale: 1.05,
                        rotate: [0, 2, -2, 0],
                        transition: {
                          rotate: { duration: 3, repeat: Infinity, ease: "easeInOut" },
                          scale: { duration: 0.2 }
                        }
                      }}
                      loading="lazy"
                    />
                  </motion.div>

                  {/* Product Info */}
                  <div className="flex-1 flex flex-col">
                    <h3 className="text-lg font-semibold text-black mb-2 line-clamp-2">
                      {product.name}
                    </h3>

                    {/* Rating */}
                    <div className="flex items-center justify-center mb-2 text-[#FDBD24]">
                      {[...Array(5)].map((_, i) => (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, scale: 0.8 }}
                          whileInView={{ opacity: 1, scale: 1 }}
                          transition={{ 
                            delay: i * 0.05,
                            type: 'spring',
                            stiffness: 500,
                            damping: 20
                          }}
                          viewport={{ once: true, margin: "-20px" }}
                          whileHover={{ scale: 1.2, rotate: 15 }}
                        >
                          <Star 
                            className={`h-4 w-4 ${i < Math.floor(product.rating) ? "fill-current" : ""}`} 
                          />
                        </motion.div>
                      ))}
                      <motion.span 
                        className="text-gray-600 text-sm ml-2"
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        transition={{ delay: 0.3 }}
                        viewport={{ once: true, margin: "-20px" }}
                      >
                        ({product.reviews})
                      </motion.span>
                    </div>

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
                      className="mt-auto"
                      initial={{ opacity: 0, y: 10 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.25 }}
                      viewport={{ once: true, margin: "-20px" }}
                    >
                      <Button 
                        className="w-full bg-[#7100E4] hover:bg-[#5A00B8] transition-colors"
                        size="sm"
                        onClick={() => addToCart({ id: product.id, nombre: product.name, precio: product.price, imagen: product.image })}
                      >
                        <ShoppingCart className="mr-2 h-4 w-4" />
                        Agregar al carrito
                      </Button>
                      
                      <Button 
                        variant="outline" 
                        className="w-full mt-2 border-[#7100E4] text-[#7100E4] hover:bg-[#F3E8FF]"
                        size="sm"
                      >
                        <Heart className="mr-2 h-4 w-4" />
                        Favorito
                      </Button>
                    </motion.div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        {/* View More Button */}
        <div className="mt-12 text-center">
          <Button 
            variant="outline" 
            className="border-2 border-[#7100E4] text-[#7100E4] hover:bg-[#F3E8FF] px-8 py-6 text-base"
          >
            Ver más productos
          </Button>
        </div>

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


