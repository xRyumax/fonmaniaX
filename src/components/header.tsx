"use client"
import { useState } from "react"
import { Search, Store, MapPin, CreditCard, Heart, Menu, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { motion } from "framer-motion"
import { AuthDialog } from "./auth/AuthDialog"
import { CartSidebar } from "./cart/CartSidebar"

export function Header() {
  const [searchQuery, setSearchQuery] = useState("")
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleSearch = () => {
    if (searchQuery.trim()) {
      const productsSection = document.querySelector('[data-section="products"]')
      productsSection?.scrollIntoView({ behavior: 'smooth' })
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
        {/* Top bar */}
        <div className="flex items-center justify-between">
          {/* Logo */}
          <motion.a 
            href="/" 
            className="flex items-center gap-3 flex-shrink-0"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <motion.img
              src="/logo.png"
              alt="Fonmania Logo"
              className="h-8 md:h-10 w-auto"
              animate={{
                filter: [
                  'drop-shadow(0 0 10px rgba(253, 189, 36, 0.5))',
                  'drop-shadow(0 0 20px rgba(253, 189, 36, 0.8))',
                  'drop-shadow(0 0 10px rgba(253, 189, 36, 0.5))'
                ]
              }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            />
            <div className="flex flex-col">
              <motion.span
                className="text-base md:text-lg font-bold text-white"
                animate={{
                  textShadow: [
                    '0 0 10px rgba(253, 189, 36, 0.5)',
                    '0 0 20px rgba(253, 189, 36, 0.8)',
                    '0 0 10px rgba(253, 189, 36, 0.5)'
                  ]
                }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              >
                Fonmania
              </motion.span>
              <span className="text-xs md:text-sm text-[#FDBD24] font-medium">Móvil</span>
            </div>
          </motion.a>

          {/* Desktop search */}
          <motion.div 
            className="hidden md:block flex-1 max-w-md mx-4"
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
                className="w-full pl-10 pr-20 py-2 rounded-full border-0 focus:ring-2 focus:ring-[#FDBD24] transition-all duration-300 hover:shadow-lg focus:shadow-xl bg-white"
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

          {/* Desktop nav + cart + auth */}
          <motion.nav 
            className="hidden md:block"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <ul className="flex items-center gap-2 text-sm">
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
                  window.location.href = '/financiamiento'
                }},
                { icon: Heart, label: "Favoritos", action: () => {
                  alert('Funcionalidad de Favoritos próximamente disponible')
                }}
              ].map((item) => {
                const IconComponent = item.icon
                return (
                  <li key={item.label}>
                    <Button
                      variant="ghost"
                      onClick={item.action}
                      className="text-white hover:text-[#FDBD24] hover:bg-white/10 text-sm transition-all"
                    >
                      <IconComponent className="h-5 w-5 mr-2" />
                      <span className="hidden lg:inline">{item.label}</span>
                    </Button>
                  </li>
                )
              })}
              <li><CartSidebar /></li>
              <li><AuthDialog /></li>
            </ul>
          </motion.nav>

          {/* Mobile hamburger (only logo + menu button) */}
          <button
            aria-label="Abrir menú"
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full bg-white/10 text-white hover:bg-white/20 transition"
            onClick={() => setMobileOpen((o) => !o)}
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile dropdown menu */}
        {mobileOpen && (
          <div className="md:hidden mt-3 rounded-xl bg-white shadow-xl p-4 text-[#2a005a]">
            {/* Search */}
            <div className="relative mb-4">
              <Input
                type="text"
                placeholder="Buscar iPhone, Samsung, Xiaomi..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={handleKeyPress}
                className="w-full pl-10 pr-20 py-2 rounded-full border border-gray-200"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Button 
                onClick={handleSearch}
                className="absolute right-1 top-1/2 -translate-y-1/2 bg-[#FDBD24] text-[#7100E4] font-bold px-3 rounded-full hover:bg-[#ffcf4f]"
              >
                Buscar
              </Button>
            </div>

            {/* Nav options */}
            <div className="grid grid-cols-2 gap-2 mb-3">
              <Button variant="outline" className="justify-start" onClick={() => {
                document.querySelector('[data-section="products"]')?.scrollIntoView({ behavior: 'smooth' });
                setMobileOpen(false)
              }}>
                <Store className="w-4 h-4 mr-2" /> Celulares
              </Button>
              <Button variant="outline" className="justify-start" onClick={() => {
                document.querySelector('[data-section="location"]')?.scrollIntoView({ behavior: 'smooth' });
                setMobileOpen(false)
              }}>
                <MapPin className="w-4 h-4 mr-2" /> Tiendas
              </Button>
              <Button variant="outline" className="justify-start" onClick={() => {
                window.location.href = '/financiamiento';
                setMobileOpen(false)
              }}>
                <CreditCard className="w-4 h-4 mr-2" /> Financiamiento
              </Button>
              <Button variant="outline" className="justify-start" onClick={() => {
                alert('Funcionalidad de Favoritos próximamente disponible');
                setMobileOpen(false)
              }}>
                <Heart className="w-4 h-4 mr-2" /> Favoritos
              </Button>
            </div>

            {/* Cart and Auth */}
            <div className="flex items-center justify-between gap-3">
              <CartSidebar />
              <AuthDialog />
            </div>
          </div>
        )}
      </div>
    </motion.header>
  )
}
