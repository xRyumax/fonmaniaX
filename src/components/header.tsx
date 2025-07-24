"use client"
import { useState } from "react"
import { Search, Store, MapPin, Wrench, CreditCard, Heart, ShoppingCart, User } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { motion } from "framer-motion"

export function Header() {
  const [searchQuery, setSearchQuery] = useState("")

  const handleSearch = () => {
    if (searchQuery.trim()) {
      // Scroll to products section
      const productsSection = document.querySelector('[data-section="products"]')
      if (productsSection) {
        productsSection.scrollIntoView({ behavior: 'smooth' })
      }
      // You can add more search logic here
      console.log('Searching for:', searchQuery)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch()
    }
  }

  return (
    <motion.header 
      className="bg-[#7100E4] p-4 shadow-lg sticky top-0 z-50 backdrop-blur-sm"
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6 }}
    >
      <div className="container mx-auto">
        <div className="flex flex-col lg:flex-row justify-between items-center gap-4">
          {/* Logo */}
          <motion.a 
            href="#" 
            className="flex items-center gap-3"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <motion.img
              src="/logo.png"
              alt="Fonmania Logo"
              className="h-12 lg:h-16 w-auto"
              animate={{
                filter: [
                  'drop-shadow(0 0 10px rgba(253, 189, 36, 0.5))',
                  'drop-shadow(0 0 20px rgba(253, 189, 36, 0.8))',
                  'drop-shadow(0 0 10px rgba(253, 189, 36, 0.5))'
                ]
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            />
            <div className="flex flex-col">
              <motion.span
                className="text-xl lg:text-2xl font-bold text-white"
                animate={{
                  textShadow: [
                    '0 0 10px rgba(253, 189, 36, 0.5)',
                    '0 0 20px rgba(253, 189, 36, 0.8)',
                    '0 0 10px rgba(253, 189, 36, 0.5)'
                  ]
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              >
                Fonmania
              </motion.span>
              <span className="text-sm lg:text-base text-[#FDBD24] font-medium">Móvil</span>
            </div>
          </motion.a>

          {/* Search Bar */}
          <motion.div 
            className="relative w-full lg:w-1/3"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <div className="relative">
              <Input
                type="text"
                placeholder="Buscar iPhone, Samsung, Xiaomi..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={handleKeyPress}
                className="w-full pl-10 pr-20 rounded-full border-0 focus:ring-2 focus:ring-[#FDBD24] transition-all duration-300 hover:shadow-lg focus:shadow-xl"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Button 
                onClick={handleSearch}
                className="absolute right-0 top-0 h-full bg-[#FDBD24] text-[#7100E4] font-bold px-4 rounded-r-full hover:bg-white transition-colors duration-200"
              >
                Buscar
              </Button>
            </div>
          </motion.div>

          {/* Navigation */}
          <motion.nav 
            className="w-full lg:w-auto"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <ul className="flex flex-wrap justify-center lg:justify-end gap-2 lg:gap-4 text-sm">
              {[
                { icon: Store, label: "Celulares", action: () => {
                  const section = document.querySelector('[data-section="products"]')
                  section?.scrollIntoView({ behavior: 'smooth' })
                }},
                { icon: MapPin, label: "Tiendas", action: () => {
                  const section = document.querySelector('[data-section="location"]')
                  section?.scrollIntoView({ behavior: 'smooth' })
                }},
                { icon: CreditCard, label: "Financiamiento", action: () => {
                  const section = document.querySelector('[data-section="newsletter"]')
                  section?.scrollIntoView({ behavior: 'smooth' })
                }},
                { icon: Heart, label: "Favoritos", action: () => {
                  alert('Funcionalidad de Favoritos próximamente disponible')
                }}
              ].map((item, index) => {
                const IconComponent = item.icon;
                return (
                  <motion.li
                    key={item.label}
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.6 + index * 0.1 }}
                  >
                    <motion.div
                      whileHover={{ scale: 1.1, y: -2 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Button
                        variant="ghost"
                        onClick={item.action}
                        className="text-white hover:text-[#FDBD24] hover:bg-white/10 text-xs lg:text-sm transition-all duration-300 hover:shadow-lg cursor-pointer"
                      >
                        <motion.div
                          whileHover={{ rotate: [0, -10, 10, 0] }}
                          transition={{ duration: 0.3 }}
                        >
                          <IconComponent className="mr-1 h-4 w-4" />
                        </motion.div>
                        {item.label}
                      </Button>
                    </motion.div>
                  </motion.li>
                );
              })}
              
              {/* Shopping Cart with animated badge */}
              <motion.li 
                className="relative"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 1.1 }}
              >
                <motion.div
                  whileHover={{ scale: 1.1, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Button 
                    variant="ghost" 
                    onClick={() => alert('Carrito de compras: 1 producto agregado')}
                    className="text-white hover:text-[#FDBD24] hover:bg-white/10 transition-all duration-300 hover:shadow-lg cursor-pointer"
                  >
                    <motion.div
                      whileHover={{ rotate: [0, -15, 15, 0] }}
                      transition={{ duration: 0.4 }}
                    >
                      <ShoppingCart className="h-5 w-5" />
                    </motion.div>
                    <motion.span 
                      className="absolute -top-1 -right-1 bg-[#FDBD24] text-[#7100E4] text-xs font-bold rounded-full h-4 w-4 flex items-center justify-center"
                      animate={{
                        scale: [1, 1.2, 1],
                        rotate: [0, 10, -10, 0]
                      }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: "easeInOut"
                      }}
                    >
                      1
                    </motion.span>
                  </Button>
                </motion.div>
              </motion.li>
              
              {/* User Profile */}
              <motion.li
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 1.2 }}
              >
                <motion.div
                  whileHover={{ scale: 1.1, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Button 
                    variant="ghost" 
                    onClick={() => alert('Perfil de usuario - Iniciar sesión o registrarse')}
                    className="text-white hover:text-[#FDBD24] hover:bg-white/10 transition-all duration-300 hover:shadow-lg cursor-pointer"
                  >
                    <motion.div
                      whileHover={{ rotate: [0, 360] }}
                      transition={{ duration: 0.6 }}
                    >
                      <User className="h-5 w-5" />
                    </motion.div>
                  </Button>
                </motion.div>
              </motion.li>
            </ul>
          </motion.nav>
        </div>
      </div>
    </motion.header>
  )
}
