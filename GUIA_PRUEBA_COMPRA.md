# 🛒 Guía Completa: Probar el Proceso de Compra

## ✅ Estado Actual
El proceso de compra está **100% funcional** y listo para probar. Incluye:
- ✅ Carrito de compras persistente
- ✅ Validación de stock en tiempo real
- ✅ Creación de pedidos en base de datos
- ✅ Actualización automática de inventario
- ✅ Página de confirmación
- ✅ Integración con WhatsApp

---

## 🚀 Paso 1: Preparar el Entorno

### 1.1 Inicializar Base de Datos
```bash
# Ejecutar migraciones de Prisma
npx prisma migrate dev

# Ejecutar seed (crea datos iniciales)
npm run db:seed
```

**Esto crea**:
- ✅ Tienda: "Tienda Central"
- ✅ Admin: admin@fonmania.com / 123456
- ✅ Cliente: juan@correo.com / 123456
- ✅ Producto de ejemplo con inventario

### 1.2 Asegurar Inventario para Todos los Productos
```bash
node scripts/ensure-inventory.js
```

**Esto garantiza**:
- ✅ Todos los productos tienen stock (15 celulares, 30 accesorios)
- ✅ Existe una tienda por defecto
- ✅ Inventario vinculado correctamente

### 1.3 Iniciar Servidor
```bash
npm run dev
```

Abre: http://localhost:3000

---

## 🛍️ Paso 2: Realizar una Compra Completa

### 2.1 Agregar Productos al Carrito

**Opción A: Desde el Home**
1. Ve a http://localhost:3000
2. Scroll hasta la sección de productos
3. Click en "Añadir al Carrito" en cualquier producto
4. Verás una notificación de éxito

**Opción B: Desde Catálogo de Celulares**
1. Click en "Catálogo de Celulares" en el hero
2. O ve a http://localhost:3000/catalogo-celulares
3. Usa filtros si deseas (precio, marca, búsqueda)
4. Click en "Añadir al Carrito" en varios productos

**Opción C: Desde Michiofertas**
1. Click en "Michiofertas" en el hero
2. O ve a http://localhost:3000/michiofertas
3. Click en "Añadir al Carrito"

**Opción D: Desde Akinator (Tu Celular Deseado)**
1. Click en "Tu Celular Deseado" en el hero
2. Responde las 10 preguntas con Max, Nia y Fon
3. En los resultados, click "Ver Oferta Exclusiva y Comprar Ahora"

### 2.2 Ver el Carrito
1. Click en el icono del carrito en el header (esquina superior derecha)
2. Se abre el carrito lateral
3. Verás todos los productos agregados
4. Puedes:
   - Modificar cantidades con +/-
   - Eliminar productos con el icono de basura
   - Ver el total actualizado

### 2.3 Ir al Checkout
1. En el carrito lateral, click "Finalizar Compra"
2. O ve directamente a http://localhost:3000/checkout

### 2.4 Llenar el Formulario de Checkout

**Datos del Cliente** (obligatorios):
```
Nombre: Juan Pérez
Email: test@fonmania.com
```

**Dirección de Envío** (obligatorios):
```
Dirección: Av. Arequipa 1234, Miraflores
Referencia: Edificio azul, Dpto 301 (opcional)
Teléfono: 987654321
DNI: 12345678 (opcional)
```

**Datos de Pago** (simulados):
```
Número de Tarjeta: 4111 1111 1111 1111
Expiración: 12/25
CVC: 123
```

### 2.5 Aplicar Código Promocional (Opcional)
1. En la sección "Código promocional"
2. Ingresa: `descuento10`
3. Click "Aplicar"
4. Verás 10% de descuento aplicado

### 2.6 Confirmar Compra
**Opción A: Pago Normal**
1. Click en "Confirmar y Pagar"
2. Verás estado de "Procesando..."
3. Espera 2 segundos

**Opción B: Pedir por WhatsApp**
1. Click en "Pedir por WhatsApp"
2. Se abrirá WhatsApp con el pedido pre-llenado
3. Envía el mensaje a +51 935 881 969

### 2.7 Ver Confirmación
1. Serás redirigido a `/order-confirmation/[id]`
2. Verás:
   - ✅ Mensaje de éxito
   - 📦 Resumen del pedido
   - 🚚 Información de envío
   - 📋 Próximos pasos
3. Opciones:
   - "Volver al Inicio"
   - "Seguir Comprando"

---

## 🔍 Paso 3: Verificar en Base de Datos

### 3.1 Abrir Prisma Studio
```bash
npx prisma studio
```

Se abrirá en: http://localhost:5555

### 3.2 Verificar Venta Creada
1. Click en tabla **"Venta"**
2. Busca el registro más reciente
3. Verifica:
   - ✅ `montoTotal`: debe coincidir con tu compra
   - ✅ `estado`: debe ser "PENDIENTE"
   - ✅ `metodoPago`: "TARJETA"
   - ✅ `esOnline`: true
   - ✅ `clienteId`: ID del cliente creado
   - ✅ `direccionEnvioId`: ID de la dirección

### 3.3 Verificar Items de Venta
1. Click en tabla **"ItemVenta"**
2. Filtra por `ventaId` (el ID de tu venta)
3. Verifica:
   - ✅ Cada producto del carrito tiene un registro
   - ✅ `cantidad`: coincide con lo que compraste
   - ✅ `precioUnitario`: precio correcto
   - ✅ `productoId`: vinculado correctamente

### 3.4 Verificar Inventario Actualizado
1. Click en tabla **"Inventario"**
2. Busca los productos que compraste
3. Verifica:
   - ✅ `cantidad`: debe estar **decrementada**
   - Ejemplo: Si había 15 y compraste 2, ahora debe haber 13

### 3.5 Verificar Cliente Creado
1. Click en tabla **"Cliente"**
2. Busca por el email que usaste
3. Verifica:
   - ✅ `nombre`: el que ingresaste
   - ✅ `email`: el que ingresaste
   - ✅ `dni`: si lo ingresaste, o "TEMP-[timestamp]"

### 3.6 Verificar Dirección de Envío
1. Click en tabla **"DireccionCliente"**
2. Busca por el `clienteId` de tu cliente
3. Verifica:
   - ✅ `alias`: "Principal"
   - ✅ `direccion`: la que ingresaste
   - ✅ `referencia`: si la ingresaste

---

## 🧪 Paso 4: Casos de Prueba Específicos

### Caso 1: Stock Insuficiente
**Objetivo**: Verificar que no se puede comprar más de lo disponible

1. Ve a Prisma Studio
2. Tabla "Inventario"
3. Cambia `cantidad` de un producto a 1
4. Intenta comprar 2 unidades de ese producto
5. **Resultado esperado**: Error "Stock insuficiente para [nombre]"

### Caso 2: Múltiples Productos
**Objetivo**: Verificar carrito con varios productos

1. Agrega 5 productos diferentes al carrito
2. Modifica cantidades de cada uno
3. Procesa la compra
4. **Resultado esperado**: 
   - 1 venta con 5 items
   - Inventario actualizado para todos

### Caso 3: Código Promocional
**Objetivo**: Verificar descuentos

1. Agrega productos por S/. 1000
2. Aplica código `descuento10`
3. **Resultado esperado**: Total = S/. 900

### Caso 4: Cliente Existente
**Objetivo**: Verificar que no se duplican clientes

1. Compra con email: test@fonmania.com
2. Compra nuevamente con el mismo email
3. Ve a Prisma Studio → Tabla "Cliente"
4. **Resultado esperado**: Solo 1 cliente con ese email

### Caso 5: Carrito Persistente
**Objetivo**: Verificar que el carrito se guarda

1. Agrega productos al carrito
2. Cierra el navegador
3. Abre nuevamente http://localhost:3000
4. Click en el icono del carrito
5. **Resultado esperado**: Los productos siguen ahí

---

## 🐛 Troubleshooting

### Error: "Stock insuficiente"
**Solución**:
```bash
node scripts/ensure-inventory.js
```

### Error: "No se pudo crear el pedido"
**Posibles causas**:
1. No existe tienda en la BD
2. No existe usuario vendedor
3. Datos del formulario incompletos

**Solución**:
```bash
npm run db:seed
```

### Error: Carrito vacío después de recargar
**Causa**: localStorage bloqueado o limpiado

**Solución**:
1. Verifica que el navegador permita localStorage
2. No uses modo incógnito
3. Limpia caché y vuelve a intentar

### Error: "Pedido no encontrado" en confirmación
**Causa**: ID de pedido inválido

**Solución**:
1. Verifica en Prisma Studio que existe la venta
2. Copia el ID exacto
3. Ve a `/order-confirmation/[id]` con el ID correcto

### Inventario no se actualiza
**Causa**: Error en la transacción de BD

**Solución**:
1. Revisa logs del servidor
2. Verifica que Prisma esté conectado
3. Reinicia el servidor

---

## 📊 Flujo Técnico Completo

```
┌─────────────────────────────────────────────────────────────┐
│                    FRONTEND (Next.js)                       │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  1. Usuario agrega productos → CartContext (localStorage)  │
│                                                             │
│  2. Click "Finalizar Compra" → /checkout                   │
│                                                             │
│  3. Llena formulario → Submit                               │
│                                                             │
│  4. POST /api/checkout                                      │
│     Body: {                                                 │
│       items: [{ id, nombre, precio, quantity }],           │
│       customerInfo: { nombre, email, telefono, dni },      │
│       shippingAddress: { direccion, alias, referencia },   │
│       paymentMethod: "TARJETA",                            │
│       total: 1200.00                                        │
│     }                                                       │
│                                                             │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                    BACKEND (API Route)                      │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  5. Validar datos de entrada                               │
│                                                             │
│  6. Buscar/Crear Cliente                                    │
│     → prisma.cliente.findUnique() o .create()              │
│                                                             │
│  7. Crear Dirección de Envío                                │
│     → prisma.direccionCliente.create()                     │
│                                                             │
│  8. Obtener Tienda y Vendedor por defecto                  │
│                                                             │
│  9. VALIDAR STOCK (crítico)                                 │
│     Para cada item:                                         │
│       → prisma.inventario.findFirst()                      │
│       → if (cantidad < item.quantity) → ERROR 400          │
│                                                             │
│  10. Crear Venta                                            │
│      → prisma.venta.create({                               │
│           montoTotal, estado: PENDIENTE,                    │
│           items: { create: [...] }                         │
│         })                                                  │
│                                                             │
│  11. ACTUALIZAR INVENTARIO                                  │
│      Para cada item:                                        │
│        → prisma.inventario.updateMany({                    │
│             data: { cantidad: { decrement: quantity } }    │
│           })                                                │
│                                                             │
│  12. Retornar { orderId, order: {...} }                    │
│                                                             │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                    BASE DE DATOS (PostgreSQL)               │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ✅ Cliente (nuevo o existente)                            │
│  ✅ DireccionCliente (nueva)                               │
│  ✅ Venta (estado: PENDIENTE)                              │
│  ✅ ItemVenta (uno por producto)                           │
│  ✅ Inventario (cantidad decrementada)                     │
│                                                             │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                    FRONTEND (Confirmación)                  │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  13. Redirect → /order-confirmation/[orderId]              │
│                                                             │
│  14. GET /api/orders/[id]/public                           │
│                                                             │
│  15. Mostrar resumen del pedido                            │
│                                                             │
│  16. Limpiar carrito (clearCart)                           │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## ✅ Checklist Final

Antes de considerar el proceso completo, verifica:

- [ ] Productos se pueden agregar al carrito desde cualquier página
- [ ] Carrito lateral muestra productos correctamente
- [ ] Cantidades se pueden modificar en el carrito
- [ ] Productos se pueden eliminar del carrito
- [ ] Total se calcula correctamente
- [ ] Formulario de checkout valida campos requeridos
- [ ] Código promocional `descuento10` funciona
- [ ] Botón "Confirmar y Pagar" procesa el pedido
- [ ] Se muestra estado de "Procesando..."
- [ ] Redirección a página de confirmación funciona
- [ ] Página de confirmación muestra datos correctos
- [ ] Venta se crea en tabla "Venta"
- [ ] Items se crean en tabla "ItemVenta"
- [ ] Inventario se actualiza correctamente
- [ ] Cliente se crea/busca correctamente
- [ ] Dirección se registra correctamente
- [ ] Carrito se limpia después de comprar
- [ ] Integración WhatsApp funciona
- [ ] Error de stock insuficiente se maneja correctamente

---

## 🎉 ¡Listo!

Si todos los pasos funcionan correctamente, el proceso de compra está **100% operativo**.

**Próximos pasos sugeridos**:
1. Integrar pasarela de pago real (Culqi, Mercado Pago)
2. Implementar notificaciones por email
3. Agregar tracking de envío
4. Panel admin para gestionar pedidos

---

**Documentación relacionada**:
- `FLUJO_PEDIDOS_ENVIOS.md`: Detalles técnicos completos
- `RESUMEN_PEDIDOS_IMPLEMENTADOS.md`: Resumen ejecutivo
- `MODULOS_FUNCIONALES.md`: Todos los módulos del proyecto
