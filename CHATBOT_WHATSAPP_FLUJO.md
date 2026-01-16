# 🤖 Chatbot WhatsApp E-commerce - Fonmania

## 📋 Flujo Completo de Automatización

---

## 🎯 Objetivo

Diseñar un chatbot de WhatsApp que califique clientes, capture información clave y transfiera leads calificados a vendedores humanos para cierre de venta con métodos de pago locales (Yape/Plin).

---

## 🔄 DIAGRAMA DE FLUJO COMPLETO

### FASE 1: CHATBOT (Calificación Automática)

```
[INICIO] Cliente envía mensaje
    ↓
┌─────────────────────────────────────────┐
│ 1. SALUDO Y PRESENTACIÓN                │
│ Bot: "¡Hola! 👋 Soy el asistente       │
│      virtual de Fonmania."             │
│ Opciones:                               │
│ 1️⃣ Ver Catálogo                        │
│ 2️⃣ Comprar un Celular                 │
│ 3️⃣ Consultar Envío                    │
│ 4️⃣ Hablar con Vendedor                │
└─────────────────────────────────────────┘
    ↓
┌─────────────────────────────────────────┐
│ 2. CAPTURA DE INTENCIÓN                 │
│ Cliente selecciona: 2️⃣ o 3️⃣           │
└─────────────────────────────────────────┘
    ↓
┌─────────────────────────────────────────┐
│ 3. IDENTIFICACIÓN DEL LEAD              │
│ Bot pregunta y almacena:                │
│ • Nombre Completo                       │
│ • Teléfono de Contacto                  │
│ • Producto/Referencia                   │
└─────────────────────────────────────────┘
    ↓
┌─────────────────────────────────────────┐
│ 4. CONFIRMACIÓN DE DATOS                │
│ Bot muestra resumen y confirma          │
└─────────────────────────────────────────┘
    ↓
┌─────────────────────────────────────────┐
│ 5. PREGUNTA DE MÉTODO                   │
│ 1️⃣ Pagar ahora con Yape/Plin          │
│ 2️⃣ Que un vendedor me llame            │
└─────────────────────────────────────────┘
    ↓
    Cliente elige opción 2️⃣
    ↓
┌─────────────────────────────────────────┐
│ 6. MENSAJE DE CIERRE BOT                │
│ "¡Excelente! En los próximos 5 minutos, │
│  un vendedor te llamará al              │
│  [TELEFONO] para confirmar tu pedido    │
│  y guiarte con el pago por Yape/Plin."  │
└─────────────────────────────────────────┘
```

### FASE 2: SISTEMA (Acciones Automáticas)

```
┌─────────────────────────────────────────┐
│ 7. ACCIONES DEL SISTEMA                 │
│                                         │
│ A. Crear Lead en BD:                    │
│    - nombre, telefono, producto         │
│    - estado: "Pendiente Llamada"        │
│    - prioridad: "Alta"                  │
│                                         │
│ B. Asignar Vendedor:                    │
│    - Query: Vendedores online           │
│    - Criterio: Menor carga              │
│                                         │
│ C. Generar Alerta:                      │
│    - Dashboard en tiempo real           │
│    - Email al vendedor                  │
│    - SMS (opcional)                     │
│    - Push notification                  │
│                                         │
│ D. Timer de 5 minutos                   │
│    - Countdown visible                  │
│    - Si no contacta: Reasignar          │
└─────────────────────────────────────────┘
```

### FASE 3: VENDEDOR (Cierre Humano)

```
┌─────────────────────────────────────────┐
│ 8. VENDEDOR RECIBE ALERTA               │
│ Dashboard muestra:                      │
│ • Nombre del cliente                    │
│ • Teléfono                              │
│ • Producto de interés                   │
│ • Tiempo restante: 4:32                 │
│ [📞 LLAMAR AHORA]                       │
└─────────────────────────────────────────┘
    ↓
┌─────────────────────────────────────────┐
│ 9. LLAMADA TELEFÓNICA                   │
│ Vendedor llama al cliente               │
│ Objetivos:                              │
│ • Confirmar interés                     │
│ • Resolver dudas                        │
│ • Generar confianza                     │
│ • Cerrar compromiso                     │
└─────────────────────────────────────────┘
    ↓
┌─────────────────────────────────────────┐
│ 10. MENSAJE DE WHATSAPP                 │
│ Vendedor envía:                         │
│ • Resumen del pedido                    │
│ • Precio total                          │
│ • Datos de Yape/Plin                    │
│ • QR Codes                              │
│ • Solicitud de comprobante              │
└─────────────────────────────────────────┘
    ↓
┌─────────────────────────────────────────┐
│ 11. CONFIRMACIÓN DE PAGO                │
│ Cliente envía comprobante               │
│ Vendedor verifica                       │
│ Genera orden de envío                   │
└─────────────────────────────────────────┘
    ↓
[FIN - VENTA COMPLETADA]
```

---

## 📊 ESTRUCTURA DE BASE DE DATOS

```prisma
model Lead {
  id                String   @id @default(cuid())
  nombre            String
  telefono          String
  producto          String
  productoId        String?
  origen            String   @default("WhatsApp Bot")
  estado            EstadoLead @default(PENDIENTE_LLAMADA)
  prioridad         Prioridad @default(ALTA)
  vendedorAsignado  String?
  vendedor          Usuario? @relation(fields: [vendedorAsignado], references: [id])
  conversacionId    String?
  notas             String?  @db.Text
  intentosLlamada   Int      @default(0)
  ultimoContacto    DateTime?
  creadoEn          DateTime @default(now())
  actualizadoEn     DateTime @updatedAt
  
  @@index([estado, prioridad])
  @@index([vendedorAsignado])
}

enum EstadoLead {
  PENDIENTE_LLAMADA
  CONTACTADO_INTERESADO
  CONTACTADO_NO_INTERESADO
  NO_CONTESTA
  PAGADO
  CANCELADO
}

enum Prioridad {
  ALTA
  MEDIA
  BAJA
}
```

---

## 🛠️ IMPLEMENTACIÓN TÉCNICA

### Plataformas Recomendadas

**Opción A: Twilio + WhatsApp Business API**
- API robusta y escalable
- Webhooks para integración
- Soporte para multimedia

**Opción B: Meta Cloud API (Oficial)**
- Gratuito hasta 1,000 conversaciones/mes
- Integración directa con Facebook

**Opción C: Plataformas No-Code**
- ManyChat, Chatfuel, Landbot

### Stack Tecnológico

```
Backend: Node.js + Express
Base de Datos: PostgreSQL (Prisma)
WhatsApp: Twilio API o Meta Cloud API
Notificaciones: Socket.io (tiempo real)
Frontend: Next.js + React
```

---

## 🔌 API ENDPOINTS

### 1. Webhook de WhatsApp

```typescript
POST /api/whatsapp/webhook
// Recibe mensajes del cliente
// Procesa con lógica del bot
// Envía respuesta automática
```

### 2. Crear Lead

```typescript
POST /api/leads/crear-desde-bot
Body: {
  nombre: string
  telefono: string
  producto: string
  conversacionId: string
}
// Crea lead en BD
// Asigna vendedor
// Envía notificaciones
```

### 3. Notificar Vendedor

```typescript
POST /api/vendedores/notificar
// Socket.io: Dashboard en tiempo real
// Email: Alerta por correo
// SMS: Mensaje de texto (opcional)
// Push: Notificación móvil
```

---

## 💬 LÓGICA DEL CHATBOT

```typescript
class ChatbotWhatsApp {
  async procesarMensaje(telefono: string, mensaje: string) {
    let estado = obtenerEstado(telefono)
    
    switch (estado.paso) {
      case 'SALUDO':
        return manejarSaludo()
      case 'CAPTURAR_NOMBRE':
        return capturarNombre(mensaje)
      case 'CAPTURAR_TELEFONO':
        return capturarTelefono(mensaje)
      case 'CAPTURAR_PRODUCTO':
        return capturarProducto(mensaje)
      case 'CONFIRMAR_DATOS':
        return confirmarDatos(mensaje)
      case 'METODO_PAGO':
        return seleccionarMetodo(mensaje)
    }
  }
  
  async seleccionarMetodo(mensaje: string) {
    if (mensaje === '2') {
      // Crear lead y notificar vendedor
      await crearLeadYNotificar(datos)
      return mensajeCierre()
    }
  }
}
```

---

## 🎨 DASHBOARD DE VENDEDOR

```tsx
function LeadsDashboard() {
  const [leads, setLeads] = useState([])
  
  useEffect(() => {
    const socket = io()
    socket.on('nuevo-lead', (lead) => {
      setLeads(prev => [lead, ...prev])
      new Audio('/alert.mp3').play()
    })
  }, [])
  
  return (
    <div>
      {leads.map(lead => (
        <LeadCard 
          key={lead.id} 
          nombre={lead.nombre}
          telefono={lead.telefono}
          producto={lead.producto}
          tiempoLimite={5 * 60}
        />
      ))}
    </div>
  )
}
```

---

Ver archivo completo para más detalles de implementación.
