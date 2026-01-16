# 🤖 Chatbot WhatsApp - Resumen Ejecutivo

## 🎯 Objetivo
Sistema híbrido (Bot + Humano) para calificar leads y transferir a vendedores para cierre con Yape/Plin.

---

## 📊 FLUJO EN 3 FASES

### FASE 1: BOT - Calificación (Automático)
1. **Saludo**: "¿En qué puedo ayudarte?"
2. **Captura datos**: Nombre, Teléfono, Producto
3. **Confirma**: Muestra resumen
4. **Pregunta**: "¿Pagar ahora o que te llamen?"
5. **Si elige "Llamar"**: Mensaje de cierre

### FASE 2: SISTEMA - Traspaso (Automático)
1. **Crea Lead** en base de datos
2. **Asigna Vendedor** disponible
3. **Notifica**: Dashboard + Email + SMS
4. **Timer**: 5 minutos para contactar

### FASE 3: VENDEDOR - Cierre (Humano)
1. **Llama** al cliente (confirmar, generar confianza)
2. **Envía WhatsApp** con datos de Yape/Plin
3. **Recibe comprobante** de pago
4. **Genera orden** de envío

---

## 🛠️ Stack Tecnológico

```
WhatsApp: Twilio API o Meta Cloud API
Backend: Next.js API Routes
Base de Datos: PostgreSQL + Prisma
Tiempo Real: Socket.io
Notificaciones: Nodemailer + SMS
```

---

## 📋 Modelos de Base de Datos

### Lead
```prisma
model Lead {
  id                String
  nombre            String
  telefono          String
  producto          String
  estado            EstadoLead  // PENDIENTE_LLAMADA
  prioridad         Prioridad   // ALTA
  vendedorAsignado  String?
  conversacionId    String?
  creadoEn          DateTime
}
```

### ConversacionWhatsApp
```prisma
model ConversacionWhatsApp {
  id              String
  telefono        String
  mensajes        Json[]
  estadoBot       String  // SALUDO, CAPTURAR_NOMBRE, etc.
  datosCapturados Json?
  creadoEn        DateTime
}
```

---

## 🔌 APIs Necesarias

### 1. Webhook WhatsApp
```
POST /api/whatsapp/webhook
- Recibe mensaje del cliente
- Procesa con lógica del bot
- Envía respuesta automática
```

### 2. Crear Lead
```
POST /api/leads/crear-desde-bot
- Crea lead en BD
- Asigna vendedor
- Envía notificaciones
```

### 3. Dashboard Vendedor
```
GET /api/vendedores/leads-pendientes
- Lista leads pendientes
- Tiempo restante
- Socket.io para tiempo real
```

---

## 💬 Lógica del Bot (Pseudocódigo)

```javascript
switch (estadoBot) {
  case 'SALUDO':
    return "¿En qué puedo ayudarte? 1️⃣ Catálogo 2️⃣ Comprar..."
    
  case 'CAPTURAR_NOMBRE':
    guardar(nombre)
    return "¿Cuál es tu teléfono?"
    
  case 'CAPTURAR_TELEFONO':
    guardar(telefono)
    return "¿Qué celular te interesa?"
    
  case 'CAPTURAR_PRODUCTO':
    guardar(producto)
    return "Confirma: Nombre, Teléfono, Producto. ¿Correcto?"
    
  case 'CONFIRMAR_DATOS':
    if (correcto) return "¿Pagar ahora o que te llamen?"
    
  case 'METODO_PAGO':
    if (opcion === 'llamar') {
      crearLead()
      notificarVendedor()
      return "Un vendedor te llamará en 5 minutos"
    }
}
```

---

## 🎨 Dashboard Vendedor

```tsx
function LeadCard({ lead }) {
  const [tiempo, setTiempo] = useState(300) // 5 min
  
  return (
    <div className="lead-urgente">
      <span>🔴 {formatTime(tiempo)}</span>
      <h3>{lead.nombre}</h3>
      <p>📞 {lead.telefono}</p>
      <p>📱 {lead.producto}</p>
      <button onClick={() => call(lead.telefono)}>
        📞 LLAMAR AHORA
      </button>
    </div>
  )
}
```

---

## 📱 Mensaje del Vendedor (Después de Llamar)

```
Hola [NOMBRE]! 👋

Gracias por tu tiempo. Como conversamos, 
aquí está la información de pago:

📱 PRODUCTO: Samsung Galaxy A54
💰 PRECIO: S/. 1,299

💳 OPCIONES DE PAGO:

🟣 YAPE:
Número: 999 888 777
Nombre: Fonmania SAC
[QR CODE]

🔵 PLIN:
Número: 999 888 777
Nombre: Fonmania SAC
[QR CODE]

📸 Envía tu comprobante aquí.

¿Alguna duda? Estoy para ayudarte 😊
```

---

## ⚙️ Configuración Rápida

### 1. Instalar dependencias
```bash
npm install twilio socket.io @prisma/client nodemailer qrcode
```

### 2. Variables de entorno
```env
TWILIO_ACCOUNT_SID=...
TWILIO_AUTH_TOKEN=...
TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886
YAPE_NUMBER=999888777
PLIN_NUMBER=999888777
```

### 3. Crear migración
```bash
npx prisma migrate dev --name add_lead_whatsapp
```

### 4. Configurar webhook en Twilio
```
URL: https://tudominio.com/api/whatsapp/webhook
Method: POST
```

---

## 🚀 Plataformas Recomendadas

### Opción 1: Twilio (Recomendado)
- ✅ API robusta
- ✅ Webhooks confiables
- ✅ Soporte multimedia
- 💰 Pago por uso

### Opción 2: Meta Cloud API
- ✅ Oficial de WhatsApp
- ✅ 1,000 conversaciones gratis/mes
- ⚠️ Más complejo de configurar

### Opción 3: No-Code (Prototipo)
- ManyChat
- Chatfuel
- Landbot
- ⚠️ Limitado para integración

---

## 📈 Métricas Clave

- **Tiempo de respuesta del bot**: < 2 segundos
- **Tiempo de asignación**: < 5 segundos
- **Tiempo de llamada del vendedor**: < 5 minutos
- **Tasa de conversión**: Leads → Ventas
- **Satisfacción del cliente**: NPS

---

## 🎯 Próximos Pasos

1. ✅ Elegir plataforma (Twilio recomendado)
2. ✅ Crear cuenta y obtener credenciales
3. ✅ Implementar modelos de BD
4. ✅ Desarrollar webhook y lógica del bot
5. ✅ Crear dashboard de vendedor
6. ✅ Configurar notificaciones
7. ✅ Probar flujo completo
8. ✅ Capacitar vendedores
9. ✅ Lanzar en producción

---

**Documentación completa en**: `CHATBOT_WHATSAPP_FLUJO.md`
