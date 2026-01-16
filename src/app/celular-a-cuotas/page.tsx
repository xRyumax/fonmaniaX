"use client"

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, CreditCard, Calculator, CheckCircle, ShoppingCart, CreditCard as IDCard, Users, Smartphone } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useCart } from '@/context/CartContext'

export default function CelularACuotasPage() {
  const [products, setProducts] = useState<any[]>([])
  const [selectedProduct, setSelectedProduct] = useState<any>(null)
  const [installments, setInstallments] = useState(12)
  const [loading, setLoading] = useState(true)
  const { addToCart } = useCart()

  useEffect(() => {
    fetchProducts()
  }, [])

  const fetchProducts = async () => {
    try {
      const response = await fetch('/api/productos?tipo=CELULAR')
      const data = await response.json()
      setProducts(data)
      if (data.length > 0) {
        setSelectedProduct(data[0])
      }
    } catch (error) {
      console.error('Error fetching products:', error)
    } finally {
      setLoading(false)
    }
  }

  const calculateMonthlyPayment = (price: number, months: number) => {
    // Simple calculation without interest for demo
    // In production, add interest rate calculation
    return (price / months).toFixed(2)
  }

  const installmentOptions = [12]

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#7100E4] via-purple-600 to-[#9333EA]">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#7100E4] to-[#9333EA] text-white py-8 px-4">
        <div className="container mx-auto">
          <div className="flex items-center justify-between mb-4">
            <Button asChild variant="ghost" className="text-white hover:bg-white/20">
              <Link href="/">
                <ArrowLeft className="w-4 h-4 mr-2" /> Volver
              </Link>
            </Button>
          </div>

          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <h1 className="text-5xl font-bold text-white mb-2 flex items-center justify-center gap-3">
              💳 Celular a Cuotas
            </h1>
            <p className="text-2xl text-[#FDBD24] font-bold mb-2">
              Financia tu celular sin intereses
            </p>
            <p className="text-lg text-purple-100">
              Paga en cómodas cuotas mensuales y llévate tu celular hoy
            </p>
          </motion.div>
        </div>
      </div>

      {/* Requirements Section - 3 Cards */}
      <div className="bg-gradient-to-r from-[#7100E4] to-[#9333EA] px-4 pb-8">
        <div className="container mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white/15 backdrop-blur-md rounded-2xl p-6 text-center border-2 border-white/30 hover:border-[#FDBD24] transition-all"
            >
              <IDCard className="w-12 h-12 text-[#FDBD24] mx-auto mb-3" />
              <h3 className="text-white font-bold text-base mb-1">DNI Vigente</h3>
              <p className="text-purple-100 text-sm">En regla</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white/15 backdrop-blur-md rounded-2xl p-6 text-center border-2 border-white/30 hover:border-[#FDBD24] transition-all"
            >
              <Users className="w-12 h-12 text-[#FDBD24] mx-auto mb-3" />
              <h3 className="text-white font-bold text-base mb-1">Ser mayor de edad</h3>
              <p className="text-purple-100 text-sm">Tener +18 años</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white/15 backdrop-blur-md rounded-2xl p-6 text-center border-2 border-white/30 hover:border-[#FDBD24] transition-all"
            >
              <Smartphone className="w-12 h-12 text-[#FDBD24] mx-auto mb-3" />
              <h3 className="text-white font-bold text-base mb-1">Chip Activo</h3>
              <p className="text-purple-100 text-sm">Línea vigente</p>
            </motion.div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Steps Section - Horizontal Timeline */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mb-12 bg-white/10 backdrop-blur-md rounded-3xl p-8 border-2 border-white/20"
        >
          <h3 className="text-3xl font-bold text-white mb-8 text-center">
            ¿Cómo Obtener tu Financiamiento?
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Step 1 */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="flex flex-col items-center text-center"
            >
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#FDBD24] to-yellow-500 flex items-center justify-center text-[#7100E4] font-bold text-3xl mb-4">
                1
              </div>
              <h4 className="text-lg font-bold text-[#FDBD24] mb-2">Prepara tus Documentos</h4>
              <p className="text-purple-100 text-sm">DNI vigente, recibo de servicios y constancia de ingresos</p>
            </motion.div>

            {/* Step 2 */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="flex flex-col items-center text-center"
            >
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#FDBD24] to-yellow-500 flex items-center justify-center text-[#7100E4] font-bold text-3xl mb-4">
                2
              </div>
              <h4 className="text-lg font-bold text-[#FDBD24] mb-2">Selecciona tu Celular</h4>
              <p className="text-purple-100 text-sm">Elige el modelo que más te guste de nuestro catálogo</p>
            </motion.div>

            {/* Step 3 */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex flex-col items-center text-center"
            >
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#FDBD24] to-yellow-500 flex items-center justify-center text-[#7100E4] font-bold text-3xl mb-4">
                3
              </div>
              <h4 className="text-lg font-bold text-[#FDBD24] mb-2">Elige tus Cuotas</h4>
              <p className="text-purple-100 text-sm">Planes flexibles de 3 a 24 meses sin intereses</p>
            </motion.div>

            {/* Step 4 */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="flex flex-col items-center text-center"
            >
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#FDBD24] to-yellow-500 flex items-center justify-center text-[#7100E4] font-bold text-3xl mb-4">
                4
              </div>
              <h4 className="text-lg font-bold text-[#FDBD24] mb-2">¡Listo! Llévalo Hoy</h4>
              <p className="text-purple-100 text-sm">Aprobación en menos de 24 horas y entrega inmediata</p>
            </motion.div>
          </div>

          <div className="mt-8 p-4 bg-blue-500/20 rounded-xl border border-blue-400/30">
            <p className="text-blue-100 text-sm">
              <strong>✓ Requisitos:</strong> Ser mayor de 18 años, tener ingresos demostrables y no estar en centrales de riesgo.
            </p>
          </div>
        </motion.div>

        {loading ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4 animate-bounce">💳</div>
            <p className="text-white text-xl">Cargando opciones de financiamiento...</p>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Product Selector */}
            <div className="lg:col-span-1">
              <Card className="bg-white/10 backdrop-blur-md border-white/20">
                <CardHeader>
                  <CardTitle className="text-white">Selecciona tu Celular</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 max-h-[600px] overflow-y-auto">
                  {products.slice(0, 10).map((product) => (
                    <motion.div
                      key={product.id}
                      whileHover={{ scale: 1.02 }}
                      onClick={() => setSelectedProduct(product)}
                      className={`p-3 rounded-lg cursor-pointer transition-all ${
                        selectedProduct?.id === product.id
                          ? 'bg-[#FDBD24] text-[#7100E4]'
                          : 'bg-white/10 text-white hover:bg-white/20'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="relative w-16 h-16 bg-white/20 rounded-lg overflow-hidden flex-shrink-0">
                          <Image
                            src={product.imagenes?.[0] || '/cat_1.png'}
                            alt={product.nombre}
                            fill
                            className="object-contain p-1"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm line-clamp-2">
                            {product.nombre}
                          </p>
                          <p className="text-sm font-bold">
                            S/. {Number(product.precio).toLocaleString('es-PE')}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </CardContent>
              </Card>
            </div>

            {/* Calculator */}
            {selectedProduct && (
              <div className="lg:col-span-2">
                <Card className="bg-white/10 backdrop-blur-md border-2 border-[#FDBD24]">
                  <CardHeader>
                    <CardTitle className="text-white text-2xl">
                      Calculadora de Cuotas
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {/* Selected Product */}
                    <div className="bg-white/10 rounded-xl p-6 mb-6">
                      <div className="grid md:grid-cols-2 gap-6">
                        <div className="relative h-64 bg-white/20 rounded-lg overflow-hidden">
                          <Image
                            src={selectedProduct.imagenes?.[0] || '/cat_1.png'}
                            alt={selectedProduct.nombre}
                            fill
                            className="object-contain p-4"
                          />
                        </div>
                        <div>
                          <h3 className="text-2xl font-bold text-white mb-2">
                            {selectedProduct.nombre}
                          </h3>
                          {selectedProduct.marca && (
                            <Badge className="mb-4 bg-purple-600 text-white">
                              {selectedProduct.marca}
                            </Badge>
                          )}
                          <div className="text-4xl font-bold text-[#FDBD24] mb-4">
                            S/. {Number(selectedProduct.precio).toLocaleString('es-PE')}
                          </div>
                          <p className="text-purple-200">
                            {selectedProduct.descripcion || 'Celular de alta calidad'}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Installment Options (Fixed 12 months) */}
                    <div className="mb-6">
                      <h4 className="text-white font-semibold mb-2 text-lg">
                        Plan de cuotas
                      </h4>
                      <div className="flex items-center gap-3">
                        <span className="px-4 py-2 rounded-xl font-bold bg-[#FDBD24] text-[#7100E4] shadow-lg">
                          12 meses sin intereses
                        </span>
                      </div>
                    </div>

                    {/* Payment Summary */}
                    <div className="bg-gradient-to-r from-[#FDBD24] to-yellow-500 rounded-xl p-6 mb-6">
                      <div className="grid md:grid-cols-3 gap-6 text-center">
                        <div>
                          <p className="text-[#5d00bb] text-sm mb-1">Precio Total</p>
                          <p className="text-3xl font-bold text-[#7100E4]">
                            S/. {Number(selectedProduct.precio).toLocaleString('es-PE')}
                          </p>
                        </div>
                        <div>
                          <p className="text-[#5d00bb] text-sm mb-1">Cuota Mensual</p>
                          <p className="text-3xl font-bold text-[#7100E4]">
                            S/. {calculateMonthlyPayment(selectedProduct.precio, installments)}
                          </p>
                        </div>
                        <div>
                          <p className="text-[#5d00bb] text-sm mb-1">Plazo</p>
                          <p className="text-3xl font-bold text-[#7100E4]">
                            {installments} meses
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="space-y-3">
                      <Button
                        onClick={() => addToCart({
                          id: selectedProduct.id,
                          nombre: selectedProduct.nombre,
                          precio: selectedProduct.precio,
                          imagenes: selectedProduct.imagenes
                        })}
                        className="w-full bg-[#FDBD24] hover:bg-[#ffcf4f] text-[#7100E4] font-bold text-lg py-6"
                      >
                        <ShoppingCart className="w-5 h-5 mr-2" />
                        L Llévalo a este preciazo
                      </Button>
                      <Button
                        asChild
                        className="w-full bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white font-bold text-lg py-6"
                      >
                        <Link href={`/product/${selectedProduct.id}`}>
                          Ver Detalles del Producto
                        </Link>
                      </Button>
                    </div>

                    {/* Info */}
                    <div className="mt-6 p-4 bg-blue-500/20 rounded-lg border border-blue-400/30">
                      <p className="text-blue-100 text-sm">
                        <strong>Nota:</strong> El financiamiento está sujeto a aprobación crediticia. 
                        Los cálculos mostrados son referenciales y no incluyen seguros opcionales.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
