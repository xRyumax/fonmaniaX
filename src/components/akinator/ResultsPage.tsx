"use client"

import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ShoppingCart, RotateCcw, Check, Star } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useCart } from '@/context/CartContext'
import type { UserAnswers } from './AkinatorFlow'

type Props = {
  products: any[]
  onRestart: () => void
  userAnswers: UserAnswers
}

export function ResultsPage({ products, onRestart, userAnswers }: Props) {
  const { addToCart } = useCart()
  const topMatch = products[0]
  const alternativeMatches = products.slice(1, 4)

  if (!topMatch) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <div className="text-6xl mb-6">😢</div>
          <h2 className="text-3xl font-bold text-white mb-4">
            No encontramos un match perfecto
          </h2>
          <p className="text-purple-200 mb-8">
            Intenta ajustar tus preferencias o explora nuestro catálogo completo
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Button onClick={onRestart} className="bg-[#FDBD24] hover:bg-[#ffcf4f] text-[#7100E4]">
              <RotateCcw className="w-4 h-4 mr-2" /> Intentar de Nuevo
            </Button>
            <Button asChild variant="outline" className="text-white border-white hover:bg-white/20">
              <Link href="/catalogo-celulares">Ver Catálogo Completo</Link>
            </Button>
          </div>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {/* Celebration Header */}
      <motion.div
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
      >
        <motion.div
          animate={{
            scale: [1, 1.1, 1],
            rotate: [0, 5, -5, 0]
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="text-6xl mb-4 flex justify-center gap-4"
        >
          <span>🐶</span>
          <span>🐱</span>
          <span>🦊</span>
        </motion.div>
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
          ¡Encontramos tu Celular Perfecto!
        </h1>
        <p className="text-xl text-purple-200">
          Max, Nia y Fon están de acuerdo: Este es tu match ideal
        </p>
      </motion.div>

      {/* Top Match Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2 }}
      >
        <Card className="bg-white/10 backdrop-blur-md border-2 border-[#FDBD24] shadow-2xl mb-8">
          <CardContent className="p-8">
            <div className="grid md:grid-cols-2 gap-8">
              {/* Product Image */}
              <div className="relative">
                <Badge className="absolute top-0 left-0 z-10 bg-[#FDBD24] text-[#7100E4] text-lg px-4 py-2">
                  {topMatch.matchPercentage}% Match
                </Badge>
                <div className="relative h-80 bg-gradient-to-br from-purple-100 to-white rounded-2xl overflow-hidden">
                  <Image
                    src={topMatch.product.imagenes?.[0] || '/cat_1.png'}
                    alt={topMatch.product.nombre}
                    fill
                    className="object-contain p-6"
                  />
                </div>
              </div>

              {/* Product Info */}
              <div className="flex flex-col justify-between">
                <div>
                  <h2 className="text-3xl font-bold text-white mb-2">
                    {topMatch.product.nombre}
                  </h2>
                  <p className="text-purple-200 mb-4">
                    {topMatch.product.descripcion || 'Celular de alta calidad'}
                  </p>

                  {/* Match Criteria */}
                  <div className="mb-6">
                    <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                      <Check className="w-5 h-5 text-green-400" />
                      Cumple con tus requisitos:
                    </h3>
                    <div className="space-y-2">
                      {topMatch.matchedCriteria.map((criteria: string, index: number) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.3 + index * 0.1 }}
                          className="flex items-center gap-2 text-purple-100"
                        >
                          <div className="w-2 h-2 bg-green-400 rounded-full" />
                          <span>{criteria}</span>
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  {/* Price */}
                  <div className="mb-6">
                    <div className="text-4xl font-bold text-[#FDBD24]">
                      S/. {Number(topMatch.product.precio).toLocaleString('es-PE')}
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="space-y-3">
                  <Button
                    onClick={() => {
                      addToCart({
                        id: topMatch.product.id,
                        nombre: topMatch.product.nombre,
                        precio: topMatch.product.precio,
                        imagenes: topMatch.product.imagenes
                      })
                    }}
                    className="w-full bg-[#FDBD24] hover:bg-[#ffcf4f] text-[#7100E4] font-bold text-lg py-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
                  >
                    <ShoppingCart className="w-5 h-5 mr-2" />
                    Ver Oferta Exclusiva y Comprar Ahora
                  </Button>
                  <Button
                    asChild
                    variant="outline"
                    className="w-full border-white text-white hover:bg-white/20"
                  >
                    <Link href={`/product/${topMatch.product.id}`}>
                      Ver Detalles Completos
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Alternative Matches */}
      {alternativeMatches.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mb-8"
        >
          <h3 className="text-2xl font-bold text-white mb-4 text-center">
            Otras opciones casi perfectas ({alternativeMatches.length})
          </h3>
          <div className="grid md:grid-cols-3 gap-4">
            {alternativeMatches.map((match: any, index: number) => (
              <motion.div
                key={match.product.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5 + index * 0.1 }}
              >
                <Card className="bg-white/10 backdrop-blur-sm border border-white/20 hover:border-[#FDBD24] transition-all duration-300 hover:scale-105">
                  <CardContent className="p-4">
                    <Badge className="mb-2 bg-purple-600 text-white">
                      {match.matchPercentage}% Match
                    </Badge>
                    <div className="relative h-40 bg-white/20 rounded-lg mb-3 overflow-hidden">
                      <Image
                        src={match.product.imagenes?.[0] || '/cat_1.png'}
                        alt={match.product.nombre}
                        fill
                        className="object-contain p-2"
                      />
                    </div>
                    <h4 className="text-white font-semibold mb-2 line-clamp-2">
                      {match.product.nombre}
                    </h4>
                    <div className="text-[#FDBD24] font-bold text-xl mb-3">
                      S/. {Number(match.product.precio).toLocaleString('es-PE')}
                    </div>
                    <Button
                      asChild
                      size="sm"
                      className="w-full bg-white/20 hover:bg-white/30 text-white"
                    >
                      <Link href={`/product/${match.product.id}`}>
                        Ver Detalles
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Restart Button */}
      <div className="text-center">
        <Button
          onClick={onRestart}
          variant="outline"
          className="border-white text-white hover:bg-white/20"
        >
          <RotateCcw className="w-4 h-4 mr-2" />
          Buscar Otro Celular
        </Button>
      </div>
    </div>
  )
}
