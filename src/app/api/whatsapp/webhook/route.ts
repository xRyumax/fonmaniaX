// src/app/api/whatsapp/webhook/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { ChatbotWhatsApp } from '@/lib/whatsapp/chatbot'
import { enviarMensajeWhatsApp } from '@/lib/whatsapp/twilioClient'

const chatbot = new ChatbotWhatsApp()

/**
 * Webhook para recibir mensajes de WhatsApp desde Twilio
 */
export async function POST(req: NextRequest) {
  try {
    // Twilio envía los datos como form-urlencoded
    const body = await req.text()
    const params = new URLSearchParams(body)
    
    // Extraer datos del mensaje
    const from = params.get('From') // whatsapp:+51927074760
    const mensaje = params.get('Body')
    const messageId = params.get('MessageSid')
    const profileName = params.get('ProfileName') // Nombre del contacto
    
    // Extraer número limpio (sin whatsapp:)
    const telefono = from?.replace('whatsapp:', '') || ''
    
    console.log('📱 Mensaje recibido:')
    console.log('  De:', telefono)
    console.log('  Nombre:', profileName)
    console.log('  Mensaje:', mensaje)
    console.log('  ID:', messageId)
    
    // Validar que tengamos los datos necesarios
    if (!telefono || !mensaje) {
      console.error('❌ Datos incompletos en el webhook')
      return NextResponse.json({ error: 'Datos incompletos' }, { status: 400 })
    }
    
    // Procesar mensaje con el chatbot
    const respuesta = await chatbot.procesarMensaje(telefono, mensaje)
    
    console.log('🤖 Respuesta generada:', respuesta.substring(0, 100) + '...')
    
    // Enviar respuesta al cliente
    const resultado = await enviarMensajeWhatsApp(telefono, respuesta)
    
    if (resultado.success) {
      console.log('✅ Respuesta enviada exitosamente')
    } else {
      console.error('❌ Error al enviar respuesta:', resultado.error)
    }
    
    // Twilio espera una respuesta 200 OK
    return NextResponse.json({ 
      success: true,
      messageId: resultado.sid 
    })
    
  } catch (error: any) {
    console.error('❌ Error en webhook de WhatsApp:', error)
    
    // Aún así devolver 200 para que Twilio no reintente
    return NextResponse.json({ 
      error: 'Error interno',
      message: error.message 
    }, { status: 200 })
  }
}

/**
 * Endpoint GET para verificar que el webhook está activo
 */
export async function GET(req: NextRequest) {
  return NextResponse.json({ 
    status: 'Webhook de WhatsApp activo',
    timestamp: new Date().toISOString()
  })
}
