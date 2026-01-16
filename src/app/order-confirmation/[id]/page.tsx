"use client"

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Header } from '@/components/header'
import { CheckCircle, Package, Truck, Home } from 'lucide-react'
import { motion } from 'framer-motion'
import Image from 'next/image'

type OrderConfirmation = {
  id: string
  total: number
  estado: string
  creadoEn: string
  items: Array<{
    nombre: string
    cantidad: number
    precio: number
    imagen?: string
  }>
  direccion: {
    alias: string
    direccion: string
  } | null
}

export default function OrderConfirmationPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const [order, setOrder] = useState<OrderConfirmation | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadOrder = async () => {
      if (!params?.id) return
      
      try {
        const res = await fetch(`/api/orders/${params.id}/public`)
        if (res.ok) {
          const data = await res.json()
          setOrder(data)
        }
      } catch (error) {
        console.error('Error loading order:', error)
      } finally {
        setLoading(false)
      }
    }

    loadOrder()
  }, [params?.id])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="container mx-auto px-4 py-16 text-center">
          <p className="text-gray-600">Cargando información del pedido...</p>
        </div>
      </div>
    )
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="container mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Pedido no encontrado</h1>
          <Button onClick={() => router.push('/')} className="bg-[#7100E4] hover:bg-[#5A00B8]">
            Volver al inicio
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Success Header */}
          <Card className="border-green-200 bg-green-50">
            <CardContent className="p-6 text-center">
              <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                ¡Pedido Confirmado!
              </h1>
              <p className="text-gray-600 mb-4">
                Tu pedido #{order.id.slice(0, 8)} ha sido procesado exitosamente
              </p>
              <p className="text-sm text-gray-500">
                Recibirás un correo de confirmación con los detalles
              </p>
            </CardContent>
          </Card>

          {/* Order Details */}
          <Card>
            <CardContent className="p-6">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <Package className="h-5 w-5" />
                Detalles del Pedido
              </h2>
              
              <div className="space-y-4">
                {order.items.map((item, index) => (
                  <div key={index} className="flex items-center gap-4 p-3 border rounded-lg">
                    <div className="relative w-16 h-16 flex-shrink-0">
                      <Image
                        src={item.imagen || '/icono.png'}
                        alt={item.nombre}
                        fill
                        className="object-contain rounded"
                      />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold">{item.nombre}</h3>
                      <p className="text-sm text-gray-600">Cantidad: {item.cantidad}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-blue-600">
                        S/. {(item.precio * item.cantidad).toLocaleString('es-PE')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 pt-6 border-t">
                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span className="text-blue-600">S/. {order.total.toLocaleString('es-PE')}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Shipping Info */}
          {order.direccion && (
            <Card>
              <CardContent className="p-6">
                <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                  <Truck className="h-5 w-5" />
                  Información de Envío
                </h2>
                <div className="space-y-2">
                  <p className="font-semibold">{order.direccion.alias}</p>
                  <p className="text-gray-600">{order.direccion.direccion}</p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Next Steps */}
          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="p-6">
              <h2 className="text-xl font-semibold mb-4">¿Qué sigue?</h2>
              <ul className="space-y-3">
                <li className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">
                    Recibirás un correo de confirmación con el número de seguimiento
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">
                    Procesaremos tu pedido en las próximas 24 horas
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">
                    El envío llegará en 2-5 días hábiles
                  </span>
                </li>
              </ul>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              onClick={() => router.push('/')}
              className="bg-[#7100E4] hover:bg-[#5A00B8]"
              size="lg"
            >
              <Home className="mr-2 h-5 w-5" />
              Volver al Inicio
            </Button>
            <Button
              onClick={() => router.push('/catalogo-celulares')}
              variant="outline"
              size="lg"
            >
              Seguir Comprando
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
