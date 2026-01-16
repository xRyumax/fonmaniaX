"use client"
import Image from "next/image"
import { useState } from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { MessageCircle, ArrowLeft, Phone, Copy, Download, Info } from "lucide-react"

const PHONE_INTL = "+14155238886"

const METHODS: Record<string, { title: string; description: string; color: string; icon?: string; qr?: string; steps: string[] }> = {
  yape: {
    title: "Pago por Yape",
    description: "Escanea el QR o envía al número indicado y envíanos el voucher por WhatsApp.",
    color: "text-purple-700",
    icon: "/yap.png",
    qr: "/qr/yape.png",
    steps: ["Escanea el QR","Ingresa el monto","Confirma y guarda el voucher","Envíanos el voucher por WhatsApp"]
  },
  plin: {
    title: "Pago por Plin",
    description: "Escanea el QR o transfiere al número, y compártenos el voucher por WhatsApp.",
    color: "text-blue-700",
    icon: "/plin.png",
    qr: "/qr/plin.png",
    steps: ["Escanea el QR","Ingresa el monto","Confirma y guarda el voucher","Envíanos el voucher por WhatsApp"]
  },
  whatsapp: {
    title: "Pagar coordinando por WhatsApp",
    description: "Conversa con un asesor para coordinar el método de pago y entrega.",
    color: "text-green-700",
    icon: "/whatsap.png",
    steps: ["Inicia chat por WhatsApp","Indica el producto","Confirma método y datos","Recibe confirmación"]
  }
}

export default function MethodPage() {
  const params = useParams<{ method: string }>()
  const router = useRouter()
  const method = params?.method?.toLowerCase()
  const data = method ? METHODS[method] : undefined
  if (!data) {
    if (typeof window !== "undefined") router.replace("/financiamiento")
    return null
  }

  const whatsappText = encodeURIComponent(`Hola, quiero pagar por ${method?.toUpperCase()}. Mi número es ${PHONE_INTL}. ¿Me ayudan a completar el pago?`)
  const waUrl = `https://wa.me/${PHONE_INTL.replace(/\+/g,"")}?text=${whatsappText}`

  const [qrSrc, setQrSrc] = useState<string | undefined>(data.qr)
  const fallbackQr = method === "yape" ? "/yap.png" : method === "plin" ? "/plin.png" : undefined
  const handleCopy = () => {
    try {
      navigator.clipboard.writeText(PHONE_INTL)
      alert("Número copiado: " + PHONE_INTL)
    } catch {}
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-6">
        <Button variant="outline" onClick={() => router.push("/financiamiento")} className="mb-6">
          <ArrowLeft className="w-4 h-4 mr-2" /> Volver
        </Button>

        <Card className="max-w-3xl mx-auto">
          <CardHeader>
            <div className="mb-3 flex justify-center">
              <div className="bg-white rounded-xl p-3 shadow ring-1 ring-gray-100">
                <Image src={data.icon ?? '/file.svg'} alt={`${method} logo`} width={56} height={56} />
              </div>
            </div>
            <CardTitle className={`text-2xl ${data.color} text-center`}>{data.title}</CardTitle>
            <CardDescription className="text-center">{data.description}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {(qrSrc || fallbackQr) && (
              <div className="flex flex-col items-center gap-3">
                <div className="rounded-2xl border p-3 bg-white shadow-sm">
                  <Image
                    src={qrSrc || fallbackQr!}
                    alt={`QR ${method}`}
                    width={280}
                    height={280}
                    onError={() => { if (fallbackQr) setQrSrc(fallbackQr) }}
                  />
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-700">
                  <span>Número:</span>
                  <b>{PHONE_INTL}</b>
                  <Button variant="outline" size="sm" onClick={handleCopy} className="h-7 px-2">
                    <Copy className="w-3.5 h-3.5 mr-1" /> Copiar
                  </Button>
                  {data.qr && (
                    <Button asChild variant="outline" size="sm" className="h-7 px-2">
                      <a href={data.qr} download>
                        <Download className="w-3.5 h-3.5 mr-1" /> Descargar QR
                      </a>
                    </Button>
                  )}
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <Info className="w-3.5 h-3.5" />
                  <span>Si no ves el QR, utiliza el botón WhatsApp para recibirlo.</span>
                </div>
              </div>
            )}

            {method === "whatsapp" && (
              <div className="flex flex-col items-center gap-3">
                <div className="rounded-2xl border p-3 bg-white shadow-sm">
                  <Image src={'/whatsap.png'} alt="WhatsApp" width={120} height={120} />
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-700">
                  <span>Contáctanos al:</span>
                  <b>{PHONE_INTL}</b>
                  <Button variant="outline" size="sm" onClick={handleCopy} className="h-7 px-2">
                    <Copy className="w-3.5 h-3.5 mr-1" /> Copiar
                  </Button>
                </div>
              </div>
            )}

            <ol className="list-decimal list-inside space-y-2 text-gray-700">
              {data.steps.map((s) => (<li key={s}>{s}</li>))}
            </ol>

            <div className="flex flex-col sm:flex-row gap-3">
              <Button asChild className="bg-green-600 hover:bg-green-700 text-white">
                <a href={waUrl} target="_blank" rel="noopener noreferrer">
                  <MessageCircle className="w-4 h-4 mr-2" /> Hablar por WhatsApp
                </a>
              </Button>
              <Button asChild variant="outline">
                <Link href="/checkout"><Phone className="w-4 h-4 mr-2" /> Ir al Checkout</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
