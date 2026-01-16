"use client"

import { motion } from "framer-motion"
import { ProductSection } from "@/components/product-section"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { SlidersHorizontal, ArrowLeft } from "lucide-react"

export default function SelectorCelularesPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      {/* Header */}
      <section className="relative bg-gradient-to-r from-[#7100E4] to-[#9333EA] text-white py-16 px-4 overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-72 h-72 bg-[#FDBD24] rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-purple-300 rounded-full blur-3xl" />
        </div>
        <div className="container mx-auto max-w-6xl relative z-10">
          <div className="flex items-center justify-between gap-4">
            <motion.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="text-3xl md:text-5xl font-bold"
            >
              Selector de Celulares
            </motion.h1>
            <Button asChild variant="outline" className="bg-white/10 border-white/30 text-white hover:bg-white/20">
              <Link href="/">
                <ArrowLeft className="w-4 h-4 mr-2" /> Volver
              </Link>
            </Button>
          </div>
          <p className="mt-3 text-purple-100 text-lg">Filtra por marca, precio y más para encontrar tu celular ideal.</p>
          <div className="mt-6 flex items-center gap-2 text-sm text-purple-100">
            <SlidersHorizontal className="w-4 h-4" />
            <span>Usa el botón "Filtros Avanzados" para abrir el panel de filtros.</span>
          </div>
        </div>
      </section>

      {/* Selector / Listado reutilizando ProductSection (ya filtra tipo=CELULAR) */}
      <div className="container mx-auto py-10">
        <ProductSection />
      </div>
    </div>
  )
}
