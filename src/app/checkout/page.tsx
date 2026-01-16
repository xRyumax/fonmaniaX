"use client"

import { useState } from 'react'
import { useCart, type CartItem } from '@/context/CartContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Header } from '@/components/header'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { ArrowLeft, CreditCard, Truck, Shield, CheckCircle, Trash2, MessageCircle, Smartphone, Store, Wallet, Calendar } from 'lucide-react'
import { motion } from 'framer-motion'

export default function CheckoutPage() {
  const { cartItems, clearCart, removeFromCart, updateQuantity } = useCart()
  const router = useRouter()
  const [promoCode, setPromoCode] = useState('')
  const [isPromoApplied, setIsPromoApplied] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [orderSuccess, setOrderSuccess] = useState(false)
  const [orderId, setOrderId] = useState<string | null>(null)
  const [paymentMethod, setPaymentMethod] = useState<'YAPE' | 'PLIN' | 'WHATSAPP' | 'TIENDA'>('YAPE')
  const [cuotas, setCuotas] = useState<number>(1) // 1 = contado, 3,6,12,18,24 = cuotas
  
  const subtotal = cartItems.reduce((sum, item) => sum + item.precio * item.quantity, 0)
  const shipping = paymentMethod === 'TIENDA' ? 0 : (subtotal >= 500 ? 0 : 30) // Envío gratis si compra >= S/. 500 o recojo en tienda
  const discount = isPromoApplied ? subtotal * 0.1 : 0 // 10% discount if promo applied
  const total = subtotal - discount + shipping
  const cuotaMensual = cuotas > 1 ? total / cuotas : 0

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsProcessing(true)

    try {
      const formData = new FormData(event.currentTarget)
      
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cartItems.map(item => ({
            id: item.id,
            nombre: item.nombre,
            precio: item.precio,
            quantity: item.quantity
          })),
          customerInfo: {
            nombre: formData.get('name') as string,
            email: formData.get('email') as string,
            telefono: formData.get('phone') as string || undefined,
            dni: formData.get('dni') as string || undefined
          },
          shippingAddress: {
            direccion: formData.get('address') as string,
            alias: 'Principal',
            referencia: formData.get('reference') as string || undefined
          },
          paymentMethod,
          cuotas,
          total,
          isOnline: paymentMethod !== 'TIENDA'
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Error al procesar el pedido')
      }

      setOrderId(data.orderId)
      setOrderSuccess(true)
      clearCart()
      
      // Redirigir después de 2 segundos a la página pública de confirmación
      setTimeout(() => {
        router.push(`/order-confirmation/${data.orderId}`)
      }, 2000)

    } catch (error: any) {
      console.error('Error en checkout:', error)
      alert(error.message || 'Error al procesar el pedido. Por favor, intenta de nuevo.')
    } finally {
      setIsProcessing(false)
    }
  }

  const handlePromoCode = () => {
    if (promoCode.toLowerCase() === 'descuento10') {
      setIsPromoApplied(true)
      alert('¡Código promocional aplicado! 10% de descuento')
    } else {
      alert('Código promocional inválido')
    }
  }

  // Mostrar mensaje de éxito
  if (orderSuccess && orderId) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="container mx-auto px-4 py-16 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-md mx-auto"
          >
            <CheckCircle className="h-20 w-20 text-green-500 mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-gray-900 mb-4">¡Pedido Realizado!</h1>
            <p className="text-gray-600 mb-2">Tu pedido #{orderId.slice(0, 8)} ha sido procesado exitosamente.</p>
            <p className="text-sm text-gray-500 mb-8">Recibirás un correo de confirmación pronto.</p>
            <Button onClick={() => router.push(`/order-confirmation/${orderId}`)} className="bg-[#7100E4] hover:bg-[#5A00B8]">
              Ver mi pedido
            </Button>
          </motion.div>
        </div>
      </div>
    )
  }

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="container mx-auto px-4 py-16 text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Tu carrito está vacío</h1>
          <p className="text-gray-600 mb-8">Agrega algunos productos para continuar con la compra</p>
          <Button onClick={() => router.push('/')} className="bg-[#7100E4] hover:bg-[#5A00B8]">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Continuar comprando
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="container mx-auto px-2 sm:px-4 py-4 sm:py-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-600 mb-4 sm:mb-6">
          <button onClick={() => router.back()} className="flex items-center gap-1 text-blue-600 hover:text-blue-800">
            <ArrowLeft className="h-3 w-3 sm:h-4 sm:w-4" />
            <span className="hidden sm:inline">Continuar comprando</span>
            <span className="sm:hidden">Volver</span>
          </button>
        </div>

        <motion.h1 
          className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mb-4 sm:mb-6 lg:mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          Finalizar Compra
        </motion.h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
          {/* Cart Items - Left Column */}
          <div className="lg:col-span-2 space-y-4 sm:space-y-6">
            {/* Cart Items */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <Card>
                <CardContent className="p-3 sm:p-4 lg:p-6">
                  <h2 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4">Carrito de Compras</h2>
                  <p className="text-sm sm:text-base text-gray-600 mb-4 sm:mb-6">{cartItems.length} producto{cartItems.length > 1 ? 's' : ''} en tu carrito</p>
                  
                  <div className="space-y-3 sm:space-y-4">
                    {cartItems.map((item: CartItem, index) => (
                      <div key={`${item.id}-${index}`} className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 p-3 sm:p-4 border rounded-lg">
                        <div className="relative flex-shrink-0">
                          <Image 
                            src={item.imagenes?.[0] || '/icono.png'} 
                            alt={item.nombre} 
                            width={60} 
                            height={60} 
                            className="sm:w-20 sm:h-20 rounded-md object-contain bg-gray-50 p-2" 
                          />
                          {item.quantity > 1 && (
                            <Badge className="absolute -top-2 -right-2 bg-[#7100E4] text-white text-xs">
                              NUEVO
                            </Badge>
                          )}
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-sm sm:text-base text-gray-900 truncate">{item.nombre}</h3>
                          <p className="text-xs sm:text-sm text-gray-600">{(item as any).brand || 'Honor'}</p>
                          <div className="flex items-center gap-2 mt-1 sm:mt-2">
                            <Badge variant="outline" className="text-xs">
                              <Truck className="h-3 w-3 mr-1" />
                              <span className="hidden sm:inline">Envío gratis</span>
                              <span className="sm:hidden">Gratis</span>
                            </Badge>
                          </div>
                        </div>
                        
                        <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start w-full sm:w-auto">
                          {/* Quantity Controls */}
                          <div className="flex items-center gap-2 mb-0 sm:mb-2">
                            <button 
                              onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                              className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100 text-sm"
                            >
                              -
                            </button>
                            <span className="w-6 sm:w-8 text-center font-medium text-sm">{item.quantity}</span>
                            <button 
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100 text-sm"
                            >
                              +
                            </button>
                          </div>
                          
                          {/* Price and Remove */}
                          <div className="flex items-center gap-3 sm:flex-col sm:items-end sm:gap-1">
                            <div className="text-right">
                              <p className="text-base sm:text-lg font-bold text-blue-600">
                                S/. {(item.precio * item.quantity).toLocaleString('es-PE')}
                              </p>
                              <p className="text-xs sm:text-sm text-gray-500 line-through">
                                S/. {Math.round(item.precio * item.quantity * 1.15).toLocaleString('es-PE')}
                              </p>
                            </div>
                            
                            <button 
                              onClick={() => removeFromCart(item.id)}
                              className="text-red-500 hover:text-red-700 flex items-center gap-1 text-sm p-1"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  <button 
                    onClick={clearCart}
                    className="text-red-500 hover:text-red-700 mt-4 flex items-center gap-2 text-sm"
                  >
                    <Trash2 className="h-4 w-4" />
                    Vaciar carrito
                  </button>
                </CardContent>
              </Card>
            </motion.div>

            {/* Shipping Form */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <Card>
                <CardContent className="p-3 sm:p-4 lg:p-6">
                  <h2 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4">Datos de Envío y Pago</h2>
                  <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
                    <div>
                      <Label htmlFor="name">Nombre Completo</Label>
                      <Input id="name" name="name" placeholder="Juan Pérez" required className="mt-1" />
                    </div>
                    <div>
                      <Label htmlFor="address">Dirección de Envío</Label>
                      <Input id="address" name="address" placeholder="Av. Siempre Viva 123" required className="mt-1" />
                    </div>
                    <div>
                      <Label htmlFor="reference">Referencia (opcional)</Label>
                      <Input id="reference" name="reference" placeholder="Cerca al parque" className="mt-1" />
                    </div>
                    <div>
                      <Label htmlFor="phone">Teléfono</Label>
                      <Input id="phone" name="phone" type="tel" placeholder="999 888 777" className="mt-1" />
                    </div>
                    <div>
                      <Label htmlFor="email">Correo Electrónico</Label>
                      <Input id="email" name="email" type="email" placeholder="juan.perez@example.com" required className="mt-1" />
                    </div>
                    <div>
                      <Label htmlFor="dni">DNI (opcional)</Label>
                      <Input id="dni" name="dni" placeholder="12345678" maxLength={8} className="mt-1" />
                    </div>
                    
                    {/* Método de Pago */}
                    <div className="border-t pt-4 mt-6">
                      <h3 className="font-semibold mb-4 flex items-center gap-2">
                        <Wallet className="h-5 w-5" />
                        Método de Pago
                      </h3>
                      <div className="grid grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => setPaymentMethod('YAPE')}
                          className={`p-4 border-2 rounded-lg flex flex-col items-center gap-2 transition-all ${
                            paymentMethod === 'YAPE' 
                              ? 'border-purple-600 bg-purple-50' 
                              : 'border-gray-200 hover:border-purple-300'
                          }`}
                        >
                          <Smartphone className="h-6 w-6 text-purple-600" />
                          <span className="font-semibold text-sm">Yape</span>
                        </button>
                        
                        <button
                          type="button"
                          onClick={() => setPaymentMethod('PLIN')}
                          className={`p-4 border-2 rounded-lg flex flex-col items-center gap-2 transition-all ${
                            paymentMethod === 'PLIN' 
                              ? 'border-blue-600 bg-blue-50' 
                              : 'border-gray-200 hover:border-blue-300'
                          }`}
                        >
                          <Wallet className="h-6 w-6 text-blue-600" />
                          <span className="font-semibold text-sm">Plin</span>
                        </button>
                        
                        <button
                          type="button"
                          onClick={() => setPaymentMethod('WHATSAPP')}
                          className={`p-4 border-2 rounded-lg flex flex-col items-center gap-2 transition-all ${
                            paymentMethod === 'WHATSAPP' 
                              ? 'border-green-600 bg-green-50' 
                              : 'border-gray-200 hover:border-green-300'
                          }`}
                        >
                          <MessageCircle className="h-6 w-6 text-green-600" />
                          <span className="font-semibold text-sm">WhatsApp</span>
                        </button>
                        
                        <button
                          type="button"
                          onClick={() => setPaymentMethod('TIENDA')}
                          className={`p-4 border-2 rounded-lg flex flex-col items-center gap-2 transition-all ${
                            paymentMethod === 'TIENDA' 
                              ? 'border-orange-600 bg-orange-50' 
                              : 'border-gray-200 hover:border-orange-300'
                          }`}
                        >
                          <Store className="h-6 w-6 text-orange-600" />
                          <span className="font-semibold text-sm">En Tienda</span>
                        </button>
                      </div>
                      
                      {/* Instrucciones según método */}
                      <div className="mt-4 p-3 bg-gray-50 rounded-lg text-sm">
                        {paymentMethod === 'YAPE' && (
                          <p className="text-gray-700">
                            📱 <strong>Yape:</strong> Recibirás un número de celular para realizar el pago. Envía tu comprobante por WhatsApp.
                          </p>
                        )}
                        {paymentMethod === 'PLIN' && (
                          <p className="text-gray-700">
                            💳 <strong>Plin:</strong> Recibirás un número de celular para realizar el pago. Envía tu comprobante por WhatsApp.
                          </p>
                        )}
                        {paymentMethod === 'WHATSAPP' && (
                          <p className="text-gray-700">
                            💬 <strong>WhatsApp:</strong> Te contactaremos para coordinar el pago y entrega.
                          </p>
                        )}
                        {paymentMethod === 'TIENDA' && (
                          <p className="text-gray-700">
                            🏪 <strong>Recojo en Tienda:</strong> Paga al recoger tu pedido. Envío gratis.
                          </p>
                        )}
                      </div>
                    </div>
                    
                    {/* Opción de Cuotas */}
                    <div className="border-t pt-4 mt-6">
                      <h3 className="font-semibold mb-4 flex items-center gap-2">
                        <Calendar className="h-5 w-5" />
                        Opciones de Pago
                      </h3>
                      <div className="space-y-2">
                        <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                          <input
                            type="radio"
                            name="cuotas"
                            value="1"
                            checked={cuotas === 1}
                            onChange={() => setCuotas(1)}
                            className="w-4 h-4"
                          />
                          <div className="flex-1">
                            <span className="font-medium">Al contado</span>
                            <p className="text-sm text-gray-600">Pago único de S/. {total.toFixed(2)}</p>
                          </div>
                        </label>
                        
                        {[3, 6, 12, 18, 24].map((numCuotas) => (
                          <label key={numCuotas} className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                            <input
                              type="radio"
                              name="cuotas"
                              value={numCuotas}
                              checked={cuotas === numCuotas}
                              onChange={() => setCuotas(numCuotas)}
                              className="w-4 h-4"
                            />
                            <div className="flex-1">
                              <span className="font-medium">{numCuotas} cuotas sin intereses</span>
                              <p className="text-sm text-gray-600">
                                {numCuotas} x S/. {(total / numCuotas).toFixed(2)} / mes
                              </p>
                            </div>
                          </label>
                        ))}
                      </div>
                      
                      {cuotas > 1 && (
                        <div className="mt-3 p-3 bg-blue-50 rounded-lg text-sm">
                          <p className="text-blue-800">
                            💡 <strong>Cuotas sin intereses:</strong> Pagarás S/. {(total / cuotas).toFixed(2)} por mes durante {cuotas} meses.
                          </p>
                        </div>
                      )}
                    </div>
                  </form>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Order Summary - Right Column */}
          <div className="space-y-4 sm:space-y-6">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              <Card className="lg:sticky lg:top-4">
                <CardContent className="p-3 sm:p-4 lg:p-6">
                  <h2 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4">Resumen del pedido</h2>
                  
                  {/* Contact Info */}
                  <div className="mb-4 sm:mb-6">
                    <h3 className="font-medium text-gray-700 mb-2 text-sm sm:text-base">Información de contacto (opcional)</h3>
                    <div className="space-y-3">
                      <div>
                        <Label htmlFor="contact-name" className="sr-only">Nombre de contacto</Label>
                        <Input id="contact-name" placeholder="Tu nombre" className="text-sm" />
                      </div>
                      <div>
                        <Label htmlFor="contact-phone" className="sr-only">Teléfono de contacto</Label>
                        <Input id="contact-phone" placeholder="Tu teléfono" className="text-sm" />
                      </div>
                      <div>
                        <Label htmlFor="contact-address" className="sr-only">Dirección de envío de contacto</Label>
                        <Input id="contact-address" placeholder="Tu dirección de envío" className="text-sm" />
                      </div>
                    </div>
                  </div>
                  
                  {/* Promo Code */}
                  <div className="mb-4 sm:mb-6">
                    <h3 className="font-medium text-gray-700 mb-2 text-sm sm:text-base">Código promocional</h3>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <Input 
                        placeholder="Ingresa tu código" 
                        value={promoCode}
                        onChange={(e) => setPromoCode(e.target.value)}
                        className="flex-1 text-sm"
                      />
                      <Button 
                        onClick={handlePromoCode}
                        variant="outline"
                        disabled={isPromoApplied}
                        className="text-sm px-3 py-2"
                      >
                        Aplicar
                      </Button>
                    </div>
                    {isPromoApplied && (
                      <p className="text-green-600 text-sm mt-2 flex items-center gap-1">
                        <CheckCircle className="h-4 w-4" />
                        Código aplicado
                      </p>
                    )}
                  </div>
                  
                  {/* Price Breakdown */}
                  <div className="space-y-2 sm:space-y-3 mb-4 sm:mb-6">
                    <div className="flex justify-between text-sm sm:text-base">
                      <span>Subtotal</span>
                      <span>S/. {subtotal.toLocaleString('es-PE')}</span>
                    </div>
                    <div className={`flex justify-between text-sm sm:text-base ${shipping === 0 ? 'text-green-600' : ''}`}>
                      <span>Envío</span>
                      <span>{shipping === 0 ? 'GRATIS' : `S/. ${shipping.toFixed(2)}`}</span>
                    </div>
                    {isPromoApplied && (
                      <div className="flex justify-between text-green-600 text-sm sm:text-base">
                        <span>Descuento (10%)</span>
                        <span>-S/. {discount.toLocaleString('es-PE')}</span>
                      </div>
                    )}
                    <hr />
                    <div className="flex justify-between text-lg sm:text-xl font-bold text-blue-600">
                      <span>Total</span>
                      <span>S/. {total.toLocaleString('es-PE')}</span>
                    </div>
                    
                    {/* Información de Cuotas */}
                    {cuotas > 1 && (
                      <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium text-blue-900">Cuota mensual:</span>
                          <span className="text-lg font-bold text-blue-600">
                            S/. {(total / cuotas).toFixed(2)}
                          </span>
                        </div>
                        <p className="text-xs text-blue-700 mt-1">
                          {cuotas} cuotas sin intereses
                        </p>
                      </div>
                    )}
                    
                    {/* Información del método de pago */}
                    <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-2 text-sm">
                        {paymentMethod === 'YAPE' && <Smartphone className="h-4 w-4 text-purple-600" />}
                        {paymentMethod === 'PLIN' && <Wallet className="h-4 w-4 text-blue-600" />}
                        {paymentMethod === 'WHATSAPP' && <MessageCircle className="h-4 w-4 text-green-600" />}
                        {paymentMethod === 'TIENDA' && <Store className="h-4 w-4 text-orange-600" />}
                        <span className="font-medium">
                          {paymentMethod === 'YAPE' && 'Pago por Yape'}
                          {paymentMethod === 'PLIN' && 'Pago por Plin'}
                          {paymentMethod === 'WHATSAPP' && 'Coordinar por WhatsApp'}
                          {paymentMethod === 'TIENDA' && 'Pago en tienda física'}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Action Buttons */}
                  <div className="space-y-2 sm:space-y-3">
                    <Button 
                      onClick={() => {
                        const form = document.querySelector('form') as HTMLFormElement
                        if (form) {
                          form.requestSubmit()
                        }
                      }}
                      disabled={isProcessing}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 sm:py-3 text-sm sm:text-base lg:text-lg disabled:opacity-50 disabled:cursor-not-allowed"
                      size="lg"
                    >
                      {paymentMethod === 'YAPE' && <Smartphone className="mr-2 h-4 w-4 sm:h-5 sm:w-5" />}
                      {paymentMethod === 'PLIN' && <Wallet className="mr-2 h-4 w-4 sm:h-5 sm:w-5" />}
                      {paymentMethod === 'WHATSAPP' && <MessageCircle className="mr-2 h-4 w-4 sm:h-5 sm:w-5" />}
                      {paymentMethod === 'TIENDA' && <Store className="mr-2 h-4 w-4 sm:h-5 sm:w-5" />}
                      {isProcessing ? (
                        <span>Procesando...</span>
                      ) : (
                        <>
                          {paymentMethod === 'YAPE' && <span>Confirmar Pedido - Pagar con Yape</span>}
                          {paymentMethod === 'PLIN' && <span>Confirmar Pedido - Pagar con Plin</span>}
                          {paymentMethod === 'WHATSAPP' && <span>Enviar Pedido por WhatsApp</span>}
                          {paymentMethod === 'TIENDA' && <span>Reservar para Recojo en Tienda</span>}
                        </>
                      )}
                    </Button>
                    
                    <Button 
                      variant="outline"
                      className="w-full border-green-500 text-green-600 hover:bg-green-50 py-2 sm:py-3 text-sm sm:text-base"
                      size="lg"
                      onClick={() => {
                        const cartItemsText = cartItems.map(item => 
                          `• ${item.nombre} (Cantidad: ${item.quantity}) - S/. ${(item.precio * item.quantity).toLocaleString('es-PE')}`
                        ).join('\n')
                        const totalText = `\n\nTotal: S/. ${total.toLocaleString('es-PE')}`
                        const message = `Hola! Quiero hacer un pedido:\n\n${cartItemsText}${totalText}\n\n¿Podrían ayudarme con la compra?`
                        const whatsappUrl = `https://wa.me/14155238886?text=${encodeURIComponent(message)}`
                        window.open(whatsappUrl, '_blank')
                      }}
                    >
                      <MessageCircle className="mr-2 h-4 w-4 sm:h-5 sm:w-5" />
                      <span className="hidden sm:inline">Pedir por WhatsApp</span>
                      <span className="sm:hidden">WhatsApp</span>
                    </Button>
                  </div>
                  
                  {/* Benefits */}
                  <div className="mt-6 pt-6 border-t">
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2 text-green-600">
                        <Truck className="h-4 w-4" />
                        <span>Envío gratis</span>
                      </div>
                      <div className="flex items-center gap-2 text-blue-600">
                        <Shield className="h-4 w-4" />
                        <span>Garantía oficial</span>
                      </div>
                      <div className="flex items-center gap-2 text-purple-600">
                        <CheckCircle className="h-4 w-4" />
                        <span>30 días para devoluciones</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  )
}
