# Flujo de Pedidos y Envíos - Fonmania

## ✅ Implementación Completa

El sistema de pedidos y envíos ahora está completamente funcional con las siguientes características:

### 🛒 Proceso de Compra

1. **Agregar productos al carrito**
   - Desde cualquier listado (Home, Catálogo, Michiofertas, Akinator)
   - Gestión de cantidades en el carrito lateral

2. **Checkout (`/checkout`)**
   - Formulario completo de datos del cliente
   - Información de envío con referencia
   - Datos de pago (simulado)
   - Código promocional (ejemplo: `descuento10` para 10% OFF)
   - Opción de pedir por WhatsApp

3. **Procesamiento del pedido**
   - Validación de stock en tiempo real
   - Creación automática de cliente si no existe
   - Registro de dirección de envío
   - Creación de venta en estado PENDIENTE
   - Actualización automática de inventario (descuenta stock)

4. **Confirmación**
   - Página de confirmación pública (`/order-confirmation/[id]`)
   - Resumen completo del pedido
   - Información de envío
   - Próximos pasos

### 📦 Archivos Creados/Modificados

#### APIs
- **`/api/checkout` (POST)**: Procesa pedidos completos
  - Valida stock
  - Crea/busca cliente
  - Registra dirección
  - Crea venta e items
  - Actualiza inventario
  - Archivo: `src/app/api/checkout/route.ts`

- **`/api/orders/[id]/public` (GET)**: Consulta pública de pedido
  - No requiere autenticación
  - Retorna info básica del pedido
  - Archivo: `src/app/api/orders/[id]/public/route.ts`

#### Páginas
- **`/checkout`**: Página de checkout actualizada
  - Integración con API real
  - Validación de formularios
  - Estados de carga
  - Manejo de errores
  - Archivo: `src/app/checkout/page.tsx`

- **`/order-confirmation/[id]`**: Confirmación pública
  - Accesible sin login
  - Muestra detalles del pedido
  - Próximos pasos
  - Archivo: `src/app/order-confirmation/[id]/page.tsx`

#### Scripts
- **`scripts/ensure-inventory.js`**: Asegura inventario para todos los productos
  - Crea tienda por defecto si no existe
  - Agrega inventario inicial (15 unidades para celulares, 30 para accesorios)
  - Actualiza productos sin stock

### 🔧 Configuración Necesaria

#### 1. Ejecutar seed de base de datos
```bash
npm run db:seed
```

Esto crea:
- Tienda por defecto
- Usuario admin (admin@fonmania.com / 123456)
- Cliente de prueba (juan@correo.com / 123456)
- Producto de ejemplo con inventario

#### 2. Asegurar inventario para productos importados
```bash
node scripts/ensure-inventory.js
```

Esto garantiza que todos los productos tengan stock disponible.

### 🧪 Cómo Probar el Flujo Completo

#### Paso 1: Preparar datos
```bash
# Ejecutar seed
npm run db:seed

# Asegurar inventario
node scripts/ensure-inventory.js

# Iniciar servidor
npm run dev
```

#### Paso 2: Realizar una compra
1. Ir a http://localhost:3000
2. Navegar a cualquier sección de productos
3. Agregar productos al carrito (botón "Añadir al Carrito")
4. Abrir carrito lateral (icono en header)
5. Click en "Finalizar Compra"
6. Llenar formulario de checkout:
   - Nombre completo
   - Dirección de envío
   - Referencia (opcional)
   - Teléfono
   - Email
   - DNI (opcional)
   - Datos de tarjeta (simulados)
7. Aplicar código promocional si deseas: `descuento10`
8. Click en "Confirmar y Pagar"

#### Paso 3: Ver confirmación
- Serás redirigido a `/order-confirmation/[id]`
- Verás el resumen completo del pedido
- Información de envío
- Próximos pasos

#### Paso 4: Verificar en base de datos
```bash
# Abrir Prisma Studio
npx prisma studio
```

Verificar:
- Tabla `Venta`: nuevo registro con estado PENDIENTE
- Tabla `ItemVenta`: items del pedido
- Tabla `Inventario`: stock actualizado (decrementado)
- Tabla `DireccionCliente`: dirección registrada
- Tabla `Cliente`: cliente creado/actualizado

### 📊 Modelo de Datos

```
Venta
├── id (CUID)
├── montoTotal
├── estado (PENDIENTE | COMPLETADA | CANCELADA)
├── metodoPago
├── esOnline (true para compras web)
├── clienteId → Cliente
├── vendedorId → Usuario (sistema online)
├── tiendaId → Tienda
├── direccionEnvioId → DireccionCliente
└── items → ItemVenta[]

ItemVenta
├── id
├── cantidad
├── precioUnitario
├── descuento
├── ventaId → Venta
└── productoId → Producto

Inventario
├── productoId
├── tiendaId
├── cantidad (se decrementa al comprar)
└── stockMinimo
```

### 🔄 Flujo de Inventario

1. **Al crear pedido**:
   - Valida que haya stock suficiente
   - Si no hay stock, retorna error 400
   - Si hay stock, procede con la venta

2. **Después de crear venta**:
   - Actualiza `Inventario.cantidad` decrementando las unidades vendidas
   - Usa `updateMany` con `decrement` para atomicidad

3. **Reposición de stock**:
   - Usar endpoint admin `/api/admin/inventory` (ya existe)
   - O script `ensure-inventory.js` para resetear

### 🚀 Próximas Mejoras Sugeridas

1. **Notificaciones por email**
   - Integrar servicio de email (SendGrid, Resend, etc.)
   - Enviar confirmación al cliente
   - Notificar al admin de nuevos pedidos

2. **Estados de pedido**
   - Actualizar estado a COMPLETADA cuando se envía
   - Tracking de envío
   - Historial de cambios de estado

3. **Pagos reales**
   - Integrar pasarela de pago (Culqi, Mercado Pago, etc.)
   - Validar pagos antes de confirmar pedido
   - Webhooks para confirmación

4. **Gestión de stock avanzada**
   - Alertas de stock bajo
   - Reserva temporal de stock durante checkout
   - Multi-tienda con disponibilidad por ubicación

5. **Panel de envíos**
   - Integración con courier
   - Generación de guías
   - Tracking en tiempo real

### 📝 Notas Importantes

- **Stock**: El sistema valida y actualiza inventario automáticamente
- **Clientes invitados**: Se crean automáticamente con DNI temporal
- **Vendedor**: Se asigna automáticamente el usuario "Sistema Online"
- **Tienda**: Se usa la primera tienda disponible o se crea una por defecto
- **Estado inicial**: Todos los pedidos inician en PENDIENTE
- **Método de pago**: Por ahora solo se registra, no se procesa realmente

### 🐛 Troubleshooting

#### Error: "Stock insuficiente"
- Ejecutar `node scripts/ensure-inventory.js`
- Verificar en Prisma Studio que hay inventario

#### Error: "No se pudo crear el pedido"
- Verificar que existe al menos una tienda
- Verificar que existe al menos un usuario vendedor
- Revisar logs de consola para detalles

#### Pedido no aparece
- Verificar en Prisma Studio tabla `Venta`
- Revisar logs del servidor
- Verificar que el ID del pedido es correcto

### ✅ Checklist de Funcionalidad

- [x] Agregar productos al carrito
- [x] Modificar cantidades en carrito
- [x] Eliminar productos del carrito
- [x] Formulario de checkout completo
- [x] Validación de stock en tiempo real
- [x] Creación de cliente automática
- [x] Registro de dirección de envío
- [x] Creación de venta en BD
- [x] Actualización de inventario
- [x] Página de confirmación pública
- [x] Integración con WhatsApp
- [x] Códigos promocionales
- [x] Cálculo de totales con descuentos
- [x] Estados de carga y errores
- [x] Responsive design

---

**Estado**: ✅ Sistema de pedidos y envíos completamente funcional
**Última actualización**: 27 de octubre, 2025
