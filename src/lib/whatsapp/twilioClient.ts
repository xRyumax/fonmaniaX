// src/lib/whatsapp/twilioClient.ts
import twilio from 'twilio'

const accountSid = process.env.TWILIO_ACCOUNT_SID!
const authToken = process.env.TWILIO_AUTH_TOKEN!
const twilioNumber = process.env.TWILIO_WHATSAPP_NUMBER!

export const twilioClient = twilio(accountSid, authToken)

/**
 * Enviar mensaje simple de WhatsApp
 */
export async function enviarMensajeWhatsApp(
  to: string, 
  mensaje: string
) {
  try {
    // Asegurar formato correcto
    const numeroFormateado = to.startsWith('+') ? to : `+${to}`
    
    const message = await twilioClient.messages.create({
      from: twilioNumber,
      to: `whatsapp:${numeroFormateado}`,
      body: mensaje
    })
    
    console.log('✅ Mensaje enviado:', message.sid)
    return { success: true, sid: message.sid }
  } catch (error: any) {
    console.error('❌ Error al enviar mensaje:', error.message)
    return { success: false, error: error.message }
  }
}

/**
 * Enviar mensaje con template (para mensajes iniciados por negocio)
 */
export async function enviarMensajeTemplate(
  to: string,
  contentSid: string,
  variables: Record<string, string>
) {
  try {
    const numeroFormateado = to.startsWith('+') ? to : `+${to}`
    
    const message = await twilioClient.messages.create({
      from: twilioNumber,
      to: `whatsapp:${numeroFormateado}`,
      contentSid: contentSid,
      contentVariables: JSON.stringify(variables)
    })
    
    console.log('✅ Template enviado:', message.sid)
    return { success: true, sid: message.sid }
  } catch (error: any) {
    console.error('❌ Error al enviar template:', error.message)
    return { success: false, error: error.message }
  }
}

/**
 * Enviar mensaje con imagen (QR code, producto, etc.)
 */
export async function enviarMensajeConImagen(
  to: string,
  mensaje: string,
  mediaUrl: string
) {
  try {
    const numeroFormateado = to.startsWith('+') ? to : `+${to}`
    
    const message = await twilioClient.messages.create({
      from: twilioNumber,
      to: `whatsapp:${numeroFormateado}`,
      body: mensaje,
      mediaUrl: [mediaUrl]
    })
    
    console.log('✅ Mensaje con imagen enviado:', message.sid)
    return { success: true, sid: message.sid }
  } catch (error: any) {
    console.error('❌ Error al enviar mensaje con imagen:', error.message)
    return { success: false, error: error.message }
  }
}

/**
 * Enviar datos de pago con QR codes
 */
export async function enviarDatosPago(
  to: string,
  producto: string,
  precio: number,
  qrYapeUrl?: string,
  qrPlinUrl?: string
) {
  const mensaje = `💳 *DATOS DE PAGO*

📱 *Producto:* ${producto}
💰 *Precio:* S/. ${precio.toFixed(2)}

*OPCIONES DE PAGO:*

🟣 *YAPE:*
Número: ${process.env.YAPE_NUMBER}
Nombre: ${process.env.YAPE_NOMBRE}

🔵 *PLIN:*
Número: ${process.env.PLIN_NUMBER}
Nombre: ${process.env.PLIN_NOMBRE}

📸 *Envía tu comprobante de pago aquí.*

_Un vendedor confirmará tu pedido en breve._ ✅`

  // Si hay QR codes, enviar con imágenes
  if (qrYapeUrl || qrPlinUrl) {
    const mediaUrls = [qrYapeUrl, qrPlinUrl].filter(Boolean) as string[]
    return enviarMensajeConImagen(to, mensaje, mediaUrls[0])
  }
  
  return enviarMensajeWhatsApp(to, mensaje)
}

/**
 * Notificar vendedor sobre nuevo lead
 */
export async function notificarVendedorWhatsApp(
  telefonoVendedor: string,
  nombreCliente: string,
  telefonoCliente: string,
  producto: string
) {
  const mensaje = `🔔 *NUEVO LEAD - LLAMAR AHORA*

👤 *Cliente:* ${nombreCliente}
📞 *Teléfono:* ${telefonoCliente}
📱 *Producto:* ${producto}

⏰ *Tiempo límite:* 5 minutos

🎯 *Acción:* Llamar para cierre de Yape/Plin`

  return enviarMensajeWhatsApp(telefonoVendedor, mensaje)
}
