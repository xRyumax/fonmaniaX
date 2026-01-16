"use client"
import Link from "next/link"
import Image from "next/image"
import { motion } from "framer-motion"
import { CreditCard, CheckCircle, ArrowRight } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

const METHODS = [
  { id: "yape", name: "Yape", icon: "/yap.png", color: "bg-purple-600", description: "Paga de forma rápida y segura con Yape", benefits: ["Transferencia instantánea","Sin comisiones","Confirmación inmediata","Disponible 24/7"] },
  { id: "plin", name: "Plin", icon: "/plin.png", color: "bg-blue-600", description: "Transfiere fácilmente con Plin", benefits: ["Pago seguro y rápido","Compatible con bancos","Sin costo adicional","Proceso simple"] },
  { id: "whatsapp", name: "WhatsApp", icon: "/whatsap.png", color: "bg-green-600", description: "Coordina tu pago por WhatsApp", benefits: ["Atención personalizada","Asesoría en tiempo real","Varias opciones de pago","Soporte completo"] }
] as const

export default function FinanciamientoPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      <motion.section className="relative bg-gradient-to-r from-[#7100E4] to-[#9333EA] text-white py-20 px-4 overflow-hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-72 h-72 bg-[#FDBD24] rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-purple-300 rounded-full blur-3xl" />
        </div>
        <div className="container mx-auto max-w-6xl relative z-10 text-center">
          <CreditCard className="w-16 h-16 mx-auto mb-6 text-[#FDBD24]" />
          <h1 className="text-4xl md:text-6xl font-bold mb-4">Opciones de Pago</h1>
          <p className="text-xl md:text-2xl text-purple-100 max-w-3xl mx-auto">Elige tu método de pago preferido y completa tu compra de forma rápida y segura</p>
        </div>
      </motion.section>

      <section className="py-16 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Métodos de Pago Disponibles</h2>
            <p className="text-lg text-gray-600">Selecciona el método que más te convenga</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {METHODS.map((m, i) => (
              <motion.div key={m.id} initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.5, delay: 0.2 + i * 0.1 }}>
                <Card className="h-full hover:shadow-2xl transition-all duration-300 border-2 hover:border-purple-300 group">
                  <CardHeader className="text-center">
                    <div className={`${m.color} w-20 h-20 rounded-2xl mx-auto mb-4 flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                      <div className="bg-white rounded-lg p-2 shadow-sm">
                        <Image src={m.icon} alt={`${m.name} logo`} width={48} height={48} />
                      </div>
                    </div>
                    <CardTitle className="text-2xl font-bold text-gray-900">{m.name}</CardTitle>
                    <CardDescription className="text-base">{m.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-3 mb-6">
                      {m.benefits.map((b, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                          <span className="text-gray-700">{b}</span>
                        </li>
                      ))}
                    </ul>
                    <Button asChild className={`w-full ${m.color} hover:opacity-90 text-white font-semibold py-6 text-lg group-hover:shadow-lg`}>
                      <Link href={`/financiamiento/${m.id}`}>
                        Continuar con {m.name}
                        <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 px-4 bg-gradient-to-r from-purple-100 to-blue-100">
        <div className="container mx-auto max-w-4xl">
          <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12 text-center">
            <h3 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6">¿Cómo funciona?</h3>
            <div className="grid md:grid-cols-3 gap-6">
              {["Selecciona","Contacta","Confirma"].map((t,i)=>(
                <div key={t}>
                  <div className="w-12 h-12 bg-purple-600 text-white rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">{i+1}</div>
                  <h4 className="font-semibold text-lg mb-2">{t}</h4>
                  <p className="text-gray-600">{i===0?"Elige tu método preferido":i===1?"Te guiamos por WhatsApp":"Realiza el pago y recibe confirmación"}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
