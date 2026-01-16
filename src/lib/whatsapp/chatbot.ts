// src/lib/whatsapp/chatbot.ts
import { PrismaClient } from '@prisma/client'
import { enviarMensajeWhatsApp, enviarDatosPago } from './twilioClient'

const prisma = new PrismaClient()

interface DatosConversacion {
  nombre?: string
  telefono?: string
  producto?: string
  [key: string]: any
}

interface RespuestaBot {
  texto: string
  nuevoEstado: string
  datos: DatosConversacion
}

export class ChatbotWhatsApp {
  /**
   * Procesar mensaje del cliente
   */
  async procesarMensaje(telefono: string, mensaje: string): Promise<string> {
    try {
      // Obtener o crear conversación
      let conversacion = await prisma.conversacionWhatsApp.findUnique({
        where: { telefono }
      })
      
      if (!conversacion) {
        conversacion = await prisma.conversacionWhatsApp.create({
          data: {
            telefono,
            estadoBot: 'SALUDO',
            mensajes: [],
            datosCapturados: {}
          }
        })
      }
      
      // Guardar mensaje del cliente
      const mensajes = (conversacion.mensajes as any[]) || []
      mensajes.push({
        tipo: 'cliente',
        texto: mensaje,
        timestamp: new Date().toISOString()
      })
      
      // Procesar según estado
      const respuesta = await this.procesarEstado(
        conversacion.estadoBot,
        mensaje,
        (conversacion.datosCapturados as DatosConversacion) || {}
      )
      
      // Guardar respuesta del bot
      mensajes.push({
        tipo: 'bot',
        texto: respuesta.texto,
        timestamp: new Date().toISOString()
      })
      
      // Actualizar conversación
      await prisma.conversacionWhatsApp.update({
        where: { id: conversacion.id },
        data: {
          mensajes,
          estadoBot: respuesta.nuevoEstado,
          datosCapturados: respuesta.datos as any,
          actualizadoEn: new Date()
        }
      })
      
      return respuesta.texto
    } catch (error) {
      console.error('Error al procesar mensaje:', error)
      return 'Lo siento, ocurrió un error. Por favor, intenta de nuevo.'
    }
  }
  
  /**
   * Procesar según estado actual
   */
  private async procesarEstado(
    estado: string,
    mensaje: string,
    datos: DatosConversacion
  ): Promise<RespuestaBot> {
    // Comandos especiales
    if (mensaje.toLowerCase() === 'menu' || mensaje.toLowerCase() === 'inicio') {
      return this.manejarSaludo()
    }
    
    switch (estado) {
      case 'SALUDO':
        return this.manejarSaludo()
      
      case 'ESPERAR_OPCION':
        return this.manejarOpcion(mensaje, datos)
      
      case 'CAPTURAR_NOMBRE':
        return this.capturarNombre(mensaje, datos)
      
      case 'CAPTURAR_TELEFONO':
        return this.capturarTelefono(mensaje, datos)
      
      case 'CAPTURAR_PRODUCTO':
        return this.capturarProducto(mensaje, datos)
      
      case 'CONFIRMAR_DATOS':
        return this.confirmarDatos(mensaje, datos)
      
      case 'METODO_PAGO':
        return this.seleccionarMetodoPago(mensaje, datos)
      
      case 'ESPERANDO_COMPROBANTE':
        return this.recibirComprobante(mensaje, datos)
      
      default:
        return this.mensajeError()
    }
  }
  
  /**
   * PASO 1: Saludo inicial
   */
  private manejarSaludo(): RespuestaBot {
    return {
      texto: `¡Hola! 👋 Soy el asistente virtual de *Fonmania*.

¿En qué puedo ayudarte hoy?

1️⃣ Ver Catálogo de Celulares
2️⃣ Comprar un Celular
3️⃣ Consultar Envío
4️⃣ Hablar con un Vendedor

_Responde con el número de tu opción._`,
      nuevoEstado: 'ESPERAR_OPCION',
      datos: {}
    }
  }
  
  /**
   * PASO 2: Manejar opción seleccionada
   */
  private manejarOpcion(mensaje: string, datos: DatosConversacion): RespuestaBot {
    const opcion = mensaje.trim()
    
    if (opcion === '2' || opcion === '3') {
      return {
        texto: `Perfecto! 📝 Para ayudarte mejor, necesito algunos datos.

¿Cuál es tu *nombre completo*?`,
        nuevoEstado: 'CAPTURAR_NOMBRE',
        datos
      }
    } else if (opcion === '1') {
      return {
        texto: `📱 *Catálogo de Celulares*

Visita nuestro catálogo completo en:
${process.env.NEXT_PUBLIC_URL}/catalogo-celulares

También puedes ver:
• Michiofertas: ${process.env.NEXT_PUBLIC_URL}/michiofertas
• Tu Celular Deseado: ${process.env.NEXT_PUBLIC_URL}/tu-celular-deseado

¿Deseas que te ayude con algo más?

1️⃣ Comprar un Celular
2️⃣ Hablar con un Vendedor`,
        nuevoEstado: 'ESPERAR_OPCION',
        datos
      }
    } else if (opcion === '4') {
      return {
        texto: `Un momento, te estoy conectando con un vendedor... 🔄

_Te responderemos en breve._`,
        nuevoEstado: 'TRANSFERIR_VENDEDOR',
        datos
      }
    } else {
      return {
        texto: `Por favor, responde con un número del *1 al 4*.`,
        nuevoEstado: 'ESPERAR_OPCION',
        datos
      }
    }
  }
  
  /**
   * PASO 3: Capturar nombre
   */
  private capturarNombre(mensaje: string, datos: DatosConversacion): RespuestaBot {
    // Validar que no sea muy corto
    if (mensaje.trim().length < 3) {
      return {
        texto: `Por favor, ingresa tu nombre completo.`,
        nuevoEstado: 'CAPTURAR_NOMBRE',
        datos
      }
    }
    
    datos.nombre = mensaje.trim()
    
    return {
      texto: `Perfecto, *${datos.nombre}*! 📞

¿Cuál es tu *número de teléfono* de contacto?

_Ejemplo: 999 888 777_`,
      nuevoEstado: 'CAPTURAR_TELEFONO',
      datos
    }
  }
  
  /**
   * PASO 4: Capturar teléfono
   */
  private capturarTelefono(mensaje: string, datos: DatosConversacion): RespuestaBot {
    // Limpiar y validar formato
    const telefonoLimpio = mensaje.replace(/\s/g, '').replace(/\+51/, '')
    
    if (!/^9\d{8}$/.test(telefonoLimpio)) {
      return {
        texto: `⚠️ Por favor, ingresa un número de teléfono válido.

_Debe ser un número peruano de 9 dígitos que empiece con 9._

Ejemplo: 999 888 777`,
        nuevoEstado: 'CAPTURAR_TELEFONO',
        datos
      }
    }
    
    datos.telefono = telefonoLimpio
    
    return {
      texto: `Excelente! 📱

¿Qué *celular* te interesa?

Puedes escribir el modelo o responder:
1️⃣ Ver catálogo completo`,
      nuevoEstado: 'CAPTURAR_PRODUCTO',
      datos
    }
  }
  
  /**
   * PASO 5: Capturar producto
   */
  private capturarProducto(mensaje: string, datos: DatosConversacion): RespuestaBot {
    if (mensaje.trim() === '1') {
      return {
        texto: `📱 *Catálogo de Celulares*

${process.env.NEXT_PUBLIC_URL}/catalogo-celulares

Cuando sepas qué modelo te interesa, escríbelo aquí.`,
        nuevoEstado: 'CAPTURAR_PRODUCTO',
        datos
      }
    }
    
    datos.producto = mensaje.trim()
    
    return {
      texto: `Perfecto! ✅ Confirma tus datos:

👤 *Nombre:* ${datos.nombre}
📞 *Teléfono:* ${datos.telefono}
📱 *Producto:* ${datos.producto}

¿Es correcto?

1️⃣ Sí, es correcto
2️⃣ Corregir datos`,
      nuevoEstado: 'CONFIRMAR_DATOS',
      datos
    }
  }
  
  /**
   * PASO 6: Confirmar datos
   */
  private confirmarDatos(mensaje: string, datos: DatosConversacion): RespuestaBot {
    const opcion = mensaje.trim()
    
    if (opcion === '1' || mensaje.toLowerCase().includes('sí') || mensaje.toLowerCase().includes('si')) {
      return {
        texto: `¡Genial! 🎉

¿Cómo prefieres continuar?

1️⃣ *Pagar ahora* con Yape/Plin
   _(Te envío los datos de pago)_

2️⃣ *Que un vendedor me llame*
   _(Para ayuda personalizada)_

_Responde 1 o 2_`,
        nuevoEstado: 'METODO_PAGO',
        datos
      }
    } else {
      return {
        texto: `Sin problema. Empecemos de nuevo. 🔄

¿Cuál es tu *nombre completo*?`,
        nuevoEstado: 'CAPTURAR_NOMBRE',
        datos: {}
      }
    }
  }
  
  /**
   * PASO 7: Seleccionar método de pago
   */
  private async seleccionarMetodoPago(mensaje: string, datos: DatosConversacion): Promise<RespuestaBot> {
    const opcion = mensaje.trim()
    
    if (opcion === '1') {
      // Pago inmediato - enviar datos
      return {
        texto: `💳 *DATOS DE PAGO*

📱 *Producto:* ${datos.producto}
💰 *Precio:* Consultar disponibilidad

*OPCIONES DE PAGO:*

🟣 *YAPE:*
Número: ${process.env.YAPE_NUMBER}
Nombre: ${process.env.YAPE_NOMBRE}

🔵 *PLIN:*
Número: ${process.env.PLIN_NUMBER}
Nombre: ${process.env.PLIN_NOMBRE}

📸 *Envía tu comprobante de pago aquí.*

_Un vendedor confirmará tu pedido y te dará el precio exacto._ ✅`,
        nuevoEstado: 'ESPERANDO_COMPROBANTE',
        datos
      }
    } else if (opcion === '2') {
      // Crear lead y notificar vendedor
      await this.crearLeadYNotificar(datos)
      
      return {
        texto: `¡Excelente! 🎉

Nuestro equipo ha sido notificado.

En los próximos *5 minutos*, un vendedor te llamará al:

📞 *${datos.telefono}*

Para confirmar tu pedido de *${datos.producto}* y guiarte con el pago por *Yape* o *Plin*. ✨

_¡Gracias por confiar en Fonmania!_ 💜`,
        nuevoEstado: 'FINALIZADO',
        datos
      }
    } else {
      return {
        texto: `Por favor, responde *1* o *2* para continuar.`,
        nuevoEstado: 'METODO_PAGO',
        datos
      }
    }
  }
  
  /**
   * PASO 8: Recibir comprobante
   */
  private recibirComprobante(mensaje: string, datos: DatosConversacion): RespuestaBot {
    return {
      texto: `✅ *Comprobante recibido*

Gracias, *${datos.nombre}*!

Un vendedor verificará tu pago y te contactará en breve para confirmar tu pedido de *${datos.producto}*.

📦 *Tiempo estimado de respuesta:* 10-15 minutos

¿Necesitas algo más?

Escribe *MENU* para ver las opciones.`,
      nuevoEstado: 'FINALIZADO',
      datos
    }
  }
  
  /**
   * Crear lead y notificar vendedor
   */
  private async crearLeadYNotificar(datos: DatosConversacion) {
    try {
      const baseUrl = process.env.NEXT_PUBLIC_URL || 'http://localhost:3000'
      
      const response = await fetch(`${baseUrl}/api/leads/crear-desde-bot`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre: datos.nombre,
          telefono: datos.telefono,
          producto: datos.producto,
          conversacionId: datos.telefono
        })
      })
      
      if (!response.ok) {
        throw new Error('Error al crear lead')
      }
      
      return await response.json()
    } catch (error) {
      console.error('Error al crear lead:', error)
      return null
    }
  }
  
  /**
   * Mensaje de error
   */
  private mensajeError(): RespuestaBot {
    return {
      texto: `Lo siento, no entendí tu mensaje. 😅

Escribe *MENU* para ver las opciones disponibles.`,
      nuevoEstado: 'SALUDO',
      datos: {}
    }
  }
}
