"use client"

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AkinatorFlow } from '@/components/akinator/AkinatorFlow'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function TuCelularDeseadoPage() {
  const [isStarted, setIsStarted] = useState(false)

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#7100E4] via-purple-600 to-[#9333EA] relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-20 left-10 w-96 h-96 bg-[#FDBD24] rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-300 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      </div>

      {/* Header with back button */}
      <div className="relative z-10 container mx-auto px-4 py-6">
        <Button asChild variant="ghost" className="text-white hover:bg-white/20">
          <Link href="/">
            <ArrowLeft className="w-4 h-4 mr-2" /> Volver al Inicio
          </Link>
        </Button>
      </div>

      <AnimatePresence mode="wait">
        {!isStarted ? (
          <motion.div
            key="intro"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="relative z-10 container mx-auto px-4 py-12 flex flex-col items-center justify-center min-h-[80vh]"
          >
            <div className="max-w-3xl mx-auto text-center">
              {/* Title */}
              <motion.h1
                initial={{ y: -30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="text-5xl md:text-7xl font-bold text-white mb-6"
              >
                💜 Tu Celular Deseado
              </motion.h1>

              {/* Subtitle */}
              <motion.p
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="text-xl md:text-2xl text-purple-100 mb-12"
              >
                Deja que Max, Nia y Fon te ayuden a encontrar el celular perfecto para ti
              </motion.p>

              {/* Mascots preview */}
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="flex justify-center gap-8 mb-12"
              >
                <div className="text-center">
                  <div className="w-24 h-24 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-5xl mb-2">
                    🐶
                  </div>
                  <p className="text-white font-semibold">Max</p>
                  <p className="text-purple-200 text-sm">Buena Onda</p>
                </div>
                <div className="text-center">
                  <div className="w-24 h-24 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-5xl mb-2">
                    🐱
                  </div>
                  <p className="text-white font-semibold">Nia</p>
                  <p className="text-purple-200 text-sm">Kawaii/Trendy</p>
                </div>
                <div className="text-center">
                  <div className="w-24 h-24 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-5xl mb-2">
                    🦊
                  </div>
                  <p className="text-white font-semibold">Fon</p>
                  <p className="text-purple-200 text-sm">Erudito</p>
                </div>
              </motion.div>

              {/* Features */}
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.8 }}
                className="grid md:grid-cols-3 gap-6 mb-12"
              >
                <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
                  <div className="text-4xl mb-3">🎯</div>
                  <h3 className="text-white font-semibold mb-2">Personalizado</h3>
                  <p className="text-purple-100 text-sm">Responde preguntas simples y encuentra tu match perfecto</p>
                </div>
                <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
                  <div className="text-4xl mb-3">📊</div>
                  <h3 className="text-white font-semibold mb-2">En Stock</h3>
                  <p className="text-purple-100 text-sm">Solo productos disponibles en Fonmania</p>
                </div>
                <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
                  <div className="text-4xl mb-3">⚡</div>
                  <h3 className="text-white font-semibold mb-2">Rápido</h3>
                  <p className="text-purple-100 text-sm">En menos de 2 minutos tendrás tu recomendación</p>
                </div>
              </motion.div>

              {/* Start button */}
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 1 }}
              >
                <Button
                  onClick={() => setIsStarted(true)}
                  className="bg-[#FDBD24] hover:bg-[#ffcf4f] text-[#7100E4] font-bold text-xl px-12 py-8 rounded-full shadow-2xl hover:shadow-[#FDBD24]/50 transition-all duration-300 hover:scale-105"
                >
                  ¡Comenzar Ahora! 🚀
                </Button>
              </motion.div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="flow"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <AkinatorFlow onRestart={() => setIsStarted(false)} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
