"use client"

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MessageCircle, X, Phone, Bot, Send } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function WhatsAppFloat() {
  const [isOpen, setIsOpen] = useState(false)
  const [activeTab, setActiveTab] = useState<'whatsapp' | 'bot'>('whatsapp')
  const [messages, setMessages] = useState<{ role: 'user' | 'bot'; text: string }[]>([
    { role: 'bot', text: '¡Hola! Soy el asistente virtual de Fonmania. Puedo ayudarte con información sobre nuestros celulares, precios, garantías, métodos de pago y servicios. ¿En qué puedo asistirte?' }
  ])
  const [userInput, setUserInput] = useState('')
  const [loading, setLoading] = useState(false)

  const whatsappNumber = "14155238886"
  
  const quickMessages = [
    {
      text: "Quiero más info de un celular",
      message: "Hola! Quiero más información sobre los celulares disponibles. ¿Podrían ayudarme?"
    },
    {
      text: "Consultar precios y ofertas",
      message: "Hola! Me gustaría consultar sobre precios y ofertas actuales. ¿Qué promociones tienen?"
    },
    {
      text: "Información de garantía",
      message: "Hola! Necesito información sobre la garantía de los productos. ¿Podrían explicarme?"
    },
    {
      text: "Métodos de pago",
      message: "Hola! ¿Qué métodos de pago aceptan y cuáles son las opciones de financiamiento?"
    }
  ]

  const handleQuickMessage = (message: string) => {
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`
    window.open(whatsappUrl, '_blank')
    setIsOpen(false)
  }

  const handleDirectChat = () => {
    const message = "Hola! Me gustaría recibir atención personalizada. ¿Podrían ayudarme?"
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`
    window.open(whatsappUrl, '_blank')
    setIsOpen(false)
  }

  const replyFromBot = (q: string) => {
    const s = q.toLowerCase()
    
    // Detectar si la pregunta NO está relacionada con la tienda
    const offTopicKeywords = [
      'clima', 'tiempo', 'lluvia', 'sol', 'temperatura',
      'política', 'presidente', 'gobierno', 'elecciones',
      'deportes', 'fútbol', 'futbol', 'mundial', 'copa',
      'cocina', 'receta', 'comida', 'restaurante',
      'película', 'pelicula', 'cine', 'netflix',
      'música', 'musica', 'canción', 'cancion',
      'historia', 'geografía', 'matemáticas', 'ciencia',
      'chiste', 'broma', 'juego', 'videojuego',
      'salud', 'medicina', 'doctor', 'hospital',
      'viaje', 'turismo', 'hotel', 'avión',
      'trabajo', 'empleo', 'curriculum', 'cv',
      'amor', 'novia', 'novio', 'relación',
      'familia', 'hijos', 'padres', 'hermanos'
    ]
    
    const isOffTopic = offTopicKeywords.some(keyword => s.includes(keyword))
    
    if (isOffTopic) {
      return 'Solo puedo ayudarte con información sobre celulares, productos, precios, garantías, métodos de pago y servicios de Fonmania. ¿En qué puedo asistirte con nuestros productos?'
    }
    
    // Respuestas específicas de la tienda
    if (s.includes('precio') || s.includes('costo') || s.includes('cuanto')) {
      return 'Puedes ver todos nuestros precios y filtrar celulares en el Selector: /selector-celulares. También puedes consultar ofertas especiales en nuestra página principal.'
    }
    if (s.includes('horario') || s.includes('hora') || s.includes('abierto')) {
      return 'Nuestro horario de atención es Lun-Sáb 9:00-18:00. También puedes contactarnos por WhatsApp las 24 horas.'
    }
    if (s.includes('sucursal') || s.includes('tienda') || s.includes('direccion') || s.includes('ubicacion')) {
      return 'Estamos ubicados en Av. Principal 123. También realizamos envíos a todo el país. ¿Te interesa algún producto específico?'
    }
    if (s.includes('garantia') || s.includes('garantía')) {
      return 'Todos nuestros productos cuentan con garantía oficial del fabricante. Los términos específicos varían según la marca. ¿De qué producto te gustaría saber más?'
    }
    if (s.includes('pago') || s.includes('financia') || s.includes('yape') || s.includes('plin') || s.includes('cuotas')) {
      return 'Aceptamos Yape, Plin, transferencias bancarias y efectivo. También ofrecemos planes de financiamiento en cuotas sin intereses. Ver más detalles en /financiamiento.'
    }
    if (s.includes('envio') || s.includes('envío') || s.includes('delivery')) {
      return 'Realizamos envíos a todo el Perú. El costo y tiempo de entrega depende de la ubicación. ¿A qué ciudad necesitas el envío?'
    }
    if (s.includes('celular') || s.includes('telefono') || s.includes('teléfono') || s.includes('smartphone')) {
      return 'Tenemos una amplia variedad de celulares de las mejores marcas: Samsung, Xiaomi, Motorola, Apple, Huawei y más. ¿Qué marca o rango de precio te interesa?'
    }
    if (s.includes('oferta') || s.includes('descuento') || s.includes('promocion')) {
      return 'Tenemos ofertas especiales todo el año. Puedes ver las promociones actuales en nuestra página principal o consultar precios específicos en /selector-celulares.'
    }
    
    // Respuesta por defecto enfocada en la tienda
    return 'Soy el asistente de Fonmania y puedo ayudarte con información sobre nuestros celulares, precios, garantías, métodos de pago, envíos y servicios. ¿Sobre qué producto o servicio te gustaría saber más?'
  }

  const sendMessage = async () => {
    const text = userInput.trim()
    if (!text || loading) return
    // Append user message immediately
    const historyWithUser = [...messages, { role: 'user' as const, text }]
    setMessages(historyWithUser)
    setUserInput('')

    // Try Ollama via /api/chat, fallback to local rules
    try {
      setLoading(true)
      const ollamaMessages = historyWithUser.map(m => ({
        role: m.role === 'user' ? 'user' : 'assistant',
        content: m.text
      }))
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: ollamaMessages })
      })
      if (!res.ok) throw new Error('ollama_failed')
      const data = await res.json()
      const reply = (data?.reply || '').toString().trim() || replyFromBot(text)
      setMessages((m) => [...m, { role: 'bot', text: reply }])
    } catch {
      // Fallback
      setMessages((m) => [...m, { role: 'bot', text: replyFromBot(text) }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            className="mb-4 bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden"
            style={{ width: '320px' }}
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-green-500 to-green-600 text-white p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                    <MessageCircle className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Fonmania</h3>
                    <p className="text-sm opacity-90">¿En qué podemos ayudarte?</p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsOpen(false)}
                  className="text-white hover:bg-white/20 h-8 w-8 p-0"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Quick Messages */}
            <div className="p-4 space-y-2">
              <div className="flex items-center gap-2 mb-3">
                <button
                  onClick={() => setActiveTab('whatsapp')}
                  className={`px-3 py-1.5 rounded-full text-sm ${activeTab === 'whatsapp' ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-700'}`}
                >
                  WhatsApp
                </button>
                <button
                  onClick={() => setActiveTab('bot')}
                  className={`px-3 py-1.5 rounded-full text-sm flex items-center gap-1 ${activeTab === 'bot' ? 'bg-purple-600 text-white' : 'bg-gray-100 text-gray-700'}`}
                >
                  <Bot className="h-4 w-4" /> Chatbot
                </button>
              </div>

              {activeTab === 'whatsapp' ? (
                <>
                  <p className="text-sm text-gray-600 mb-3">Mensajes rápidos:</p>
                  {quickMessages.map((item, index) => (
                    <motion.button
                      key={index}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleQuickMessage(item.message)}
                      className="w-full text-left p-3 rounded-lg border border-gray-200 hover:border-green-300 hover:bg-green-50 transition-all duration-200 text-sm"
                    >
                      {item.text}
                    </motion.button>
                  ))}

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleDirectChat}
                    className="w-full mt-4 p-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg font-medium flex items-center justify-center gap-2 hover:from-green-600 hover:to-green-700 transition-all duration-200"
                  >
                    <Phone className="h-4 w-4" />
                    Chatear directamente
                  </motion.button>
                </>
              ) : (
                <>
                  <div className="h-64 overflow-y-auto space-y-2 mb-3 pr-1">
                    {messages.map((m, i) => (
                      <div
                        key={i}
                        className={`${m.role === 'user' ? 'bg-purple-600 text-white ml-12' : 'bg-gray-100 text-gray-800 mr-12'} px-3 py-2 rounded-lg text-sm w-fit max-w-[85%]`}
                      >
                        {m.text}
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      value={userInput}
                      onChange={(e) => setUserInput(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') sendMessage() }}
                      placeholder="Pregunta sobre celulares, precios, garantías..."
                      className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-300"
                    />
                    <Button onClick={sendMessage} className="bg-purple-600 hover:bg-purple-700 text-white">
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </>
              )}
            </div>

            {/* Footer */}
            <div className="bg-gray-50 px-4 py-3 text-center">
              <p className="text-xs text-gray-500">
                Respuesta típica en pocos minutos
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Button */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-full shadow-2xl flex items-center justify-center hover:from-green-600 hover:to-green-700 transition-all duration-300"
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div
              key="close"
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <X className="h-6 w-6" />
            </motion.div>
          ) : (
            <motion.div
              key="whatsapp"
              initial={{ rotate: 90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: -90, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <MessageCircle className="h-6 w-6" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>

      {/* Pulse Animation */}
      {!isOpen && (
        <motion.div
          className="absolute inset-0 bg-green-500 rounded-full -z-10"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.7, 0, 0.7],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      )}
    </div>
  )
}
