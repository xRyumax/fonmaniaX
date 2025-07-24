"use client"
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, ChevronUp, Filter, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Slider } from '@/components/ui/slider'
import { Badge } from '@/components/ui/badge'

interface FilterSidebarProps {
  isOpen: boolean
  onClose: () => void
  onFiltersChange: (filters: any) => void
}

export function FilterSidebar({ isOpen, onClose, onFiltersChange }: FilterSidebarProps) {
  const [expandedSections, setExpandedSections] = useState({
    marca: true,
    precio: true,
    camara: true,
    modalidades: true,
    colores: true
  })

  const [filters, setFilters] = useState({
    marcas: [] as string[],
    precioMin: 0,
    precioMax: 6179,
    camaras: [] as string[],
    modalidades: [] as string[],
    colores: [] as string[]
  })

  const brands = [
    { name: 'Apple', icon: '🍎', count: 45 },
    { name: 'Samsung', icon: '📱', count: 38 },
    { name: 'Honor', icon: '🏆', count: 15 },
    { name: 'Oppo', icon: '⭕', count: 12 },
    { name: 'Xiaomi', icon: '🔥', count: 32 },
    { name: 'Motorola', icon: '📡', count: 18 },
    { name: 'Vivo', icon: '💫', count: 22 },
    { name: 'ZTE', icon: '⚡', count: 8 },
    { name: 'Realme', icon: '🚀', count: 14 },
    { name: 'TCL', icon: '📺', count: 6 }
  ]

  const cameraSpecs = [
    { label: 'Hasta 20MP', value: '20MP', count: 45 },
    { label: 'De 21MP a 50MP', value: '21-50MP', count: 67 },
    { label: 'De 51MP a 90MP', value: '51-90MP', count: 23 },
    { label: 'Más de 100MP', value: '100MP+', count: 17 }
  ]

  const modalidades = [
    { label: 'Portabilidad', value: 'portabilidad', count: 89 },
    { label: 'Renovación', value: 'renovacion', count: 45 },
    { label: 'Línea Nueva', value: 'linea_nueva', count: 123 }
  ]

  const colores = [
    { label: 'Blanco', value: 'blanco', color: '#FFFFFF', count: 34 },
    { label: 'Negro', value: 'negro', color: '#000000', count: 67 },
    { label: 'Azul', value: 'azul', color: '#0066FF', count: 45 }
  ]

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section as keyof typeof prev]
    }))
  }

  const handleBrandChange = (brand: string, checked: boolean) => {
    const newMarcas = checked 
      ? [...filters.marcas, brand]
      : filters.marcas.filter(m => m !== brand)
    
    const newFilters = { ...filters, marcas: newMarcas }
    setFilters(newFilters)
    onFiltersChange(newFilters)
  }

  const handlePriceChange = (value: number[]) => {
    const newFilters = { ...filters, precioMin: value[0], precioMax: value[1] }
    setFilters(newFilters)
    onFiltersChange(newFilters)
  }

  const clearFilters = () => {
    const newFilters = {
      marcas: [],
      precioMin: 0,
      precioMax: 6179,
      camaras: [],
      modalidades: [],
      colores: []
    }
    setFilters(newFilters)
    onFiltersChange(newFilters)
  }

  const activeFiltersCount = filters.marcas.length + filters.camaras.length + filters.modalidades.length + filters.colores.length

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          
          {/* Sidebar */}
          <motion.div
            className="fixed left-0 top-0 h-full w-80 bg-white shadow-2xl z-50 overflow-y-auto"
            initial={{ x: -320 }}
            animate={{ x: 0 }}
            exit={{ x: -320 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
          >
            {/* Header */}
            <div className="sticky top-0 bg-white border-b border-gray-200 p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Filter className="h-5 w-5 text-[#7100E4]" />
                <h2 className="text-lg font-semibold text-gray-900">Filtros</h2>
                {activeFiltersCount > 0 && (
                  <Badge className="bg-[#7100E4] text-white">
                    {activeFiltersCount}
                  </Badge>
                )}
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearFilters}
                  className="text-gray-500 hover:text-[#7100E4]"
                >
                  Limpiar
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onClose}
                  className="text-gray-500 hover:text-[#7100E4]"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="p-4 space-y-6">
              {/* Marca */}
              <div className="border-b border-gray-100 pb-4">
                <motion.button
                  className="flex items-center justify-between w-full text-left"
                  onClick={() => toggleSection('marca')}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <h3 className="font-semibold text-gray-900">Marca</h3>
                  {expandedSections.marca ? (
                    <ChevronUp className="h-4 w-4 text-gray-500" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-gray-500" />
                  )}
                </motion.button>
                
                <AnimatePresence>
                  {expandedSections.marca && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="mt-3 space-y-2 overflow-hidden"
                    >
                      <div className="grid grid-cols-3 gap-2">
                        {brands.map((brand, index) => (
                          <motion.div
                            key={brand.name}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05 }}
                            className="flex flex-col items-center"
                          >
                            <motion.div
                              className={`w-16 h-16 border-2 rounded-lg flex items-center justify-center cursor-pointer transition-all duration-200 ${
                                filters.marcas.includes(brand.name)
                                  ? 'border-[#7100E4] bg-[#7100E4]/10'
                                  : 'border-gray-200 hover:border-[#7100E4]/50'
                              }`}
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => handleBrandChange(brand.name, !filters.marcas.includes(brand.name))}
                            >
                              <span className="text-2xl">{brand.icon}</span>
                            </motion.div>
                            <span className="text-xs text-gray-600 mt-1 text-center">{brand.name}</span>
                            <span className="text-xs text-gray-400">{brand.count}</span>
                          </motion.div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Precio */}
              <div className="border-b border-gray-100 pb-4">
                <motion.button
                  className="flex items-center justify-between w-full text-left"
                  onClick={() => toggleSection('precio')}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <h3 className="font-semibold text-gray-900">Precio</h3>
                  {expandedSections.precio ? (
                    <ChevronUp className="h-4 w-4 text-gray-500" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-gray-500" />
                  )}
                </motion.button>
                
                <AnimatePresence>
                  {expandedSections.precio && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="mt-4 space-y-4 overflow-hidden"
                    >
                      <div className="px-2">
                        <Slider
                          value={[filters.precioMin, filters.precioMax]}
                          onValueChange={handlePriceChange}
                          max={6179}
                          min={0}
                          step={50}
                          className="w-full"
                        />
                        <div className="flex justify-between text-sm text-gray-600 mt-2">
                          <span>S/ {filters.precioMin.toFixed(2)}</span>
                          <span>S/ {filters.precioMax.toFixed(2)}</span>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Cámara Principal */}
              <div className="border-b border-gray-100 pb-4">
                <motion.button
                  className="flex items-center justify-between w-full text-left"
                  onClick={() => toggleSection('camara')}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <h3 className="font-semibold text-gray-900">Cámara Principal</h3>
                  {expandedSections.camara ? (
                    <ChevronUp className="h-4 w-4 text-gray-500" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-gray-500" />
                  )}
                </motion.button>
                
                <AnimatePresence>
                  {expandedSections.camara && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="mt-3 space-y-2 overflow-hidden"
                    >
                      {cameraSpecs.map((spec, index) => (
                        <motion.div
                          key={spec.value}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.05 }}
                          className="flex items-center space-x-2"
                        >
                          <Checkbox
                            id={spec.value}
                            checked={filters.camaras.includes(spec.value)}
                            onCheckedChange={(checked) => {
                              const newCamaras = checked 
                                ? [...filters.camaras, spec.value]
                                : filters.camaras.filter(c => c !== spec.value)
                              const newFilters = { ...filters, camaras: newCamaras }
                              setFilters(newFilters)
                              onFiltersChange(newFilters)
                            }}
                          />
                          <label
                            htmlFor={spec.value}
                            className="text-sm text-gray-700 cursor-pointer flex-1"
                          >
                            {spec.label}
                          </label>
                          <span className="text-xs text-gray-400">({spec.count})</span>
                        </motion.div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Modalidades */}
              <div className="border-b border-gray-100 pb-4">
                <motion.button
                  className="flex items-center justify-between w-full text-left"
                  onClick={() => toggleSection('modalidades')}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <h3 className="font-semibold text-gray-900">Modalidades</h3>
                  {expandedSections.modalidades ? (
                    <ChevronUp className="h-4 w-4 text-gray-500" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-gray-500" />
                  )}
                </motion.button>
                
                <AnimatePresence>
                  {expandedSections.modalidades && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="mt-3 space-y-3 overflow-hidden"
                    >
                      {modalidades.map((modalidad, index) => (
                        <motion.div
                          key={modalidad.value}
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: index * 0.1 }}
                          className={`p-3 rounded-lg border-2 cursor-pointer transition-all duration-200 ${
                            filters.modalidades.includes(modalidad.value)
                              ? 'border-[#7100E4] bg-[#7100E4]/10'
                              : 'border-gray-200 hover:border-[#7100E4]/50'
                          }`}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => {
                            const newModalidades = filters.modalidades.includes(modalidad.value)
                              ? filters.modalidades.filter(m => m !== modalidad.value)
                              : [...filters.modalidades, modalidad.value]
                            const newFilters = { ...filters, modalidades: newModalidades }
                            setFilters(newFilters)
                            onFiltersChange(newFilters)
                          }}
                        >
                          <div className="text-center">
                            <div className="font-medium text-gray-900">{modalidad.label}</div>
                            <div className="text-xs text-gray-500 mt-1">{modalidad.count} productos</div>
                          </div>
                        </motion.div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Colores */}
              <div>
                <motion.button
                  className="flex items-center justify-between w-full text-left"
                  onClick={() => toggleSection('colores')}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <h3 className="font-semibold text-gray-900">Colores</h3>
                  {expandedSections.colores ? (
                    <ChevronUp className="h-4 w-4 text-gray-500" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-gray-500" />
                  )}
                </motion.button>
                
                <AnimatePresence>
                  {expandedSections.colores && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="mt-3 space-y-3 overflow-hidden"
                    >
                      <div className="flex gap-3">
                        {colores.map((color, index) => (
                          <motion.div
                            key={color.value}
                            initial={{ opacity: 0, scale: 0 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: index * 0.1 }}
                            className="flex flex-col items-center"
                          >
                            <motion.div
                              className={`w-12 h-12 rounded-full border-4 cursor-pointer transition-all duration-200 ${
                                filters.colores.includes(color.value)
                                  ? 'border-[#7100E4] scale-110'
                                  : 'border-gray-300 hover:border-[#7100E4]/50'
                              }`}
                              style={{ backgroundColor: color.color }}
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => {
                                const newColores = filters.colores.includes(color.value)
                                  ? filters.colores.filter(c => c !== color.value)
                                  : [...filters.colores, color.value]
                                const newFilters = { ...filters, colores: newColores }
                                setFilters(newFilters)
                                onFiltersChange(newFilters)
                              }}
                            />
                            <span className="text-xs text-gray-600 mt-1">{color.label}</span>
                            <span className="text-xs text-gray-400">{color.count}</span>
                          </motion.div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
