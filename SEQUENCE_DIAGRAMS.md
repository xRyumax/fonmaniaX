# 🔁 Diagramas de Secuencia — Fonmania

Este documento reúne los principales flujos del sistema expresados como diagramas de secuencia (Mermaid). Las referencias a endpoints y módulos apuntan a rutas bajo `src/app/api/` y componentes del App Router.

---

## 1) Login de Cliente

```mermaid
sequenceDiagram
  autonumber
  participant U as Usuario (Cliente)
  participant FE as Next.js Frontend
  participant API as POST /api/auth/login
  participant DB as Prisma (PostgreSQL)
  participant JWT as jsonwebtoken

  U->>FE: Completa email + password y envía formulario
  FE->>API: POST /api/auth/login { email, password }
  API->>DB: prisma.cliente.findUnique({ where: { email } })
  DB-->>API: Cliente (id, hashPassword, nombre, email)
  API->>API: bcrypt.compare(password, hashPassword)
  alt Credenciales válidas
    API->>JWT: sign({ userId, email, nombre, role: CUSTOMER }, JWT_SECRET, 1h)
    JWT-->>API: token
    API-->>FE: 200 { token } + Set-Cookie: token=HttpOnly
    FE->>FE: Guarda token (localStorage, dev) y redirige a /account
  else Inválidas
    API-->>FE: 401 { error: "Credenciales inválidas" }
  end
```

Notas: Implementado en `src/app/api/auth/login/route.ts`. En desarrollo existe fallback `JWT_SECRET=devsecret`.

---

## 2) Ver Producto y Añadir al Carrito

```mermaid
sequenceDiagram
  autonumber
  participant U as Usuario
  participant FE as Next.js Frontend
  participant API_LIST as GET /api/productos
  participant API_DETAIL as GET /api/products/[id]
  participant State as CartContext (Cliente)

  U->>FE: Navega al catálogo
  FE->>API_LIST: GET /api/productos
  API_LIST-->>FE: 200 [ {id, nombre, precio, imagenes, ...} ]
  FE->>U: Lista renderizada
  U->>FE: Click en producto
  FE->>API_DETAIL: GET /api/products/:id
  API_DETAIL-->>FE: 200 { id, nombre, precio, descripcion, specs, imagenes }
  U->>FE: Selecciona cantidad/variante y pulsa "Añadir"
  FE->>State: addToCart({ id, nombre, precio, imagen })
  State-->>FE: Carrito actualizado (subtotal/contador)
```

Notas: Listado en `src/app/api/productos/route.ts`, detalle en `src/app/api/products/[id]/route.ts`.

---

## 3) Checkout por WhatsApp

```mermaid
sequenceDiagram
  autonumber
  participant U as Usuario
  participant FE as Next.js Frontend (Checkout)
  participant WA as WhatsApp (wa.me)

  U->>FE: Abre página de checkout y revisa el resumen
  FE->>FE: Calcula total del carrito (productos x cantidad)
  U->>FE: Click "Enviar pedido por WhatsApp"
  FE->>WA: Abrir wa.me/+51935881969?text=Resumen%20del%20pedido...(items, cantidades, total)
  WA-->>U: Chat con mensaje prellenado listo para enviar
```

Notas: Integración documentada, disponible con botón flotante y acciones en producto/checkout. Número: `+51 935 881 969`.

---

## 4) Admin: Login y Métricas del Dashboard

```mermaid
sequenceDiagram
  autonumber
  participant ADM as Administrador
  participant FE as Next.js Admin UI (/admin)
  participant API_LOGIN as POST /api/auth/admin/login
  participant API_METRICS as GET /api/admin/metrics/summary
  participant Guard as requireAdmin()

  ADM->>FE: Activa modo Admin en AuthDialog y realiza login
  FE->>API_LOGIN: POST /api/auth/admin/login { email, password }
  API_LOGIN-->>FE: 200 { token } + Set-Cookie: token=HttpOnly (role=ADMIN)
  FE->>FE: Redirección a /admin
  FE->>API_METRICS: GET /api/admin/metrics/summary (Cookie: token)
  API_METRICS->>Guard: Validar token/rol
  Guard-->>API_METRICS: OK
  API_METRICS-->>FE: 200 { ingresos, pedidos, nuevosClientes, productosVendidos, ventasPorDia, pedidosRecientes }
  FE->>ADM: Renderiza cards y gráficos
```

Notas: La forma de respuesta de métricas está alineada con el frontend y tiene fallback demo.

---

## 5) Admin: Consulta de Inventario (bajo stock y búsqueda)

```mermaid
sequenceDiagram
  autonumber
  participant ADM as Administrador/Supervisor
  participant FE as Admin UI (Inventario)
  participant API as GET /api/admin/inventory
  participant Guard as requireAdmin()
  participant DB as Prisma

  ADM->>FE: Abre sección Inventario y aplica filtros (q, lowStock, tienda, paginación)
  FE->>API: GET /api/admin/inventory?q=...&lowStock=1&tiendaId=...&take=20&skip=0
  API->>Guard: Validar token y rol
  Guard-->>API: OK
  API->>DB: prisma.inventario.findMany({ where, select, orderBy, ... })
  DB-->>API: Filas inventario relacionadas a producto/tienda
  API->>API: Mapear items, calcular bajoStock (cantidad <= stockMinimo), aplicar paginación
  API-->>FE: 200 { total, skip, take, items: [ {productoId, codigo, nombre, marca, tipo, precio, cantidad, stockMinimo, tienda, bajoStock} ] }
  FE->>ADM: Renderiza tabla y resalta bajo stock
```

Notas: Implementado en `src/app/api/admin/inventory/route.ts` con fallback demo cuando no hay datos y DEMO_MODE activo.

---

## 6) Cliente: Pedidos y Detalle de Pedido

```mermaid
sequenceDiagram
  autonumber
  participant U as Cliente autenticado
  participant FE as Next.js Frontend (/account)
  participant API_LIST as GET /api/account/orders
  participant API_DETAIL as GET /api/account/orders/[id]
  participant Guard as requireCustomer()

  U->>FE: Entra a /account/orders
  FE->>API_LIST: GET /api/account/orders (Cookie: token)
  API_LIST->>Guard: Validar token y clienteId
  Guard-->>API_LIST: OK
  API_LIST-->>FE: 200 { total, items: [...] }
  U->>FE: Selecciona un pedido
  FE->>API_DETAIL: GET /api/account/orders/:id
  API_DETAIL->>Guard: Validar token y ownership (clienteId)
  Guard-->>API_DETAIL: OK
  API_DETAIL-->>FE: 200 { id, items, estado, montoTotal, ... }
```

Notas: Endpoints protegidos con `requireCustomer` y scoping por `clienteId`.

---

## 7) Actividades (PlantUML, multi‑página)

```plantuml
@startuml
title Actividad: Navegar catálogo y filtrar/buscar
start
:Usuario ingresa al sitio;
:Mostrar home con banners y destacados;
:Entra a Catálogo;
repeat
  :Ajusta filtros (categoría, marca, precio);
  :Escribe búsqueda opcional;
  :Solicitar productos filtrados;
  if (¿Hay resultados?) then (sí)
    :Renderizar lista paginada;
  else (no)
    :Mostrar "Sin resultados" + sugerencias;
  endif
repeat while (¿Quiere refinar más?) is (sí)
stop

newpage
title Actividad: Ver detalle de producto y agregar al carrito
start
:Usuario abre página de producto;
:Solicitar datos del producto;
:Mostrar imágenes, specs, precio, stock;
if (¿Selecciona variante/cantidad válida?) then (sí)
  :Agregar al carrito;
  :Actualizar estado del carrito;
  :Mostrar feedback "Agregado";
else (no)
  :Indicar selección requerida o stock insuficiente;
endif
stop

newpage
title Actividad: Registro / Inicio de sesión
start
if (¿Tiene cuenta?) then (sí)
  :Ingresar email y password;
  :Validar credenciales;
  if (¿Válidas?) then (sí)
    :Crear sesión/JWT;
    :Redirigir a página previa;
  else (no)
    :Mostrar error y opciones de reintento/restablecer;
  endif
else (no)
  :Completar formulario de registro;
  :Validar email único y password;
  :Crear usuario;
  :Crear sesión/JWT;
  :Redirigir a página previa;
endif
stop

newpage
title Actividad: Gestión de perfil y direcciones
start
:Usuario abre "Mi cuenta";
partition "Perfil" {
  :Editar nombre/teléfono;
  :Guardar cambios;
  :Confirmar actualización;
}
partition "Direcciones" {
  repeat
    :Crear/Editar/Eliminar dirección;
    if (¿Marcar como principal?) then (sí)
      :Establecer principal y desmarcar otras;
    endif
    :Guardar;
  repeat while (¿Más cambios?) is (sí)
}
stop

newpage
title Actividad: Carrito
start
:Usuario abre carrito;
repeat
  :Modificar cantidades;
  if (¿Cantidad > stock?) then (sí)
    :Ajustar a máximo disponible;
    :Mostrar aviso;
  endif
  :Eliminar productos si corresponde;
repeat while (¿Seguir editando?) is (sí)
:Aplicar cupon/beneficio si existe;
:Calcular subtotal;
stop

newpage
title Actividad: Checkout
start
if (¿Autenticado?) then (sí)
  :Cargar datos de perfil;
else (no)
  :Solicitar login/registro;
  if (¿Login OK?) then (sí)
    :Continuar;
  else (no)
    stop
  endif
endif

:Seleccionar dirección de envío;
:Seleccionar método de envío;
:Revisar carrito final;
:Seleccionar método de pago;
:Calcular total (productos+envío-descuentos);
:Confirmar términos;
:Crear Pedido (PENDIENTE) + Intento de pago;
:Redirigir a pasarela si aplica;
stop

newpage
title Actividad: Pago
start
:Usuario autoriza pago en pasarela;
:Pasarela responde callback/webhook;
if (¿Pago exitoso?) then (sí)
  :Registrar Pago CAPTURADO;
  :Actualizar Pedido -> PAGADO;
else (no)
  :Registrar Pago FALLIDO;
  :Mantener Pedido en PENDIENTE o cancelar intento;
endif
stop

newpage
title Actividad: Post-pago (fulfillment y notificaciones)
start
if (Pedido == PAGADO) then (sí)
  :Disminuir stock por ítem;
  if (¿Stock negativo?) then (sí)
    :Crear alerta de inventario;
  endif
  :Generar comprobante PDF;
  :Enviar email/WhatsApp de confirmación;
  :Crear orden de envío con courier;
else (no)
  :Esperar reintento de pago o expirar carrito/pedido;
endif
stop

newpage
title Actividad: Estado de pedido, cancelaciones y devoluciones
start
:Usuario abre "Mis pedidos";
:Solicitar lista de pedidos;
:Seleccionar pedido;
:Mostrar línea de tiempo (PENDIENTE->PAGADO->EN_PROCESO->ENVIADO->ENTREGADO);
if (¿Solicitar cancelación?) then (sí)
  if (¿Aún no enviado?) then (sí)
    :Marcar CANCELADO y reembolsar si procede;
  else (no)
    :Rechazar cancelación; ofrecer devolución tras entrega;
  endif
endif
if (¿Solicitar devolución?) then (sí)
  :Crear RMA/solicitud;
  :Validar condiciones;
  :Procesar reembolso/bono tras recepción;
endif
stop

newpage
title Actividad: Admin login
start
:Admin abre /admin/login;
:Ingresar credenciales;
:Validar contra Auth/DB;
if (¿Válidas y con rol?) then (sí)
  :Emitir sesión/JWT admin;
  :Redirigir a dashboard;
else (no)
  :Mostrar error;
endif
stop

newpage
title Actividad: Admin - CRUD de productos
start
:Admin abre listado de productos;
repeat
  if (¿Crear?) then (sí)
    :Completar formulario;
    :Validar SKU único y campos;
    :Guardar producto;
  elseif (¿Editar?) then (sí)
    :Actualizar campos;
    :Guardar cambios;
  elseif (¿Eliminar/Desactivar?) then (sí)
    :Confirmar acción;
    :Marcar inactivo o borrar si permitido;
  endif
repeat while (¿Más acciones?) is (sí)
stop

newpage
title Actividad: Admin - Gestión de inventario
start
:Admin abre módulo inventario;
:Buscar producto/variantes;
repeat
  :Ajustar stock (entrada/salida);
  :Registrar motivo (compra, ajuste, venta, devolución);
  :Guardar movimiento;
  :Actualizar stock actual;
repeat while (¿Más ajustes?) is (sí)
:Revisar alertas de stock bajo;
stop

newpage
title Actividad: Admin - Banners
start
:Admin abre banners;
repeat
  if (¿Crear?) then (sí)
    :Subir imagen/URL destino/posición/orden;
    :Guardar;
  elseif (¿Editar?) then (sí)
    :Actualizar campos/orden/activo;
    :Guardar;
  elseif (¿Eliminar?) then (sí)
    :Confirmar y eliminar;
  endif
repeat while (¿Más cambios?) is (sí)
:Previsualizar home;
stop

newpage
title Actividad: Admin - Gestión de pedidos
start
:Admin abre pedidos;
:Filtrar por estado/fecha/cliente;
:Seleccionar pedido;
if (¿Pago pendiente?) then (sí)
  :Contactar cliente o reenviar link;
endif
if (¿Listo para preparar?) then (sí)
  :Cambiar a EN_PROCESO;
  :Imprimir comprobante/packing;
endif
if (¿Listo para envío?) then (sí)
  :Generar guía con courier;
  :Cambiar a ENVIADO;
  :Notificar al cliente;
endif
if (¿Entregado?) then (sí)
  :Cambiar a ENTREGADO;
endif
stop

newpage
title Actividad: Reportes
start
:Admin abre reportes;
:Seleccionar rango de fechas y tipo (ventas, top productos, inventario);
:Generar consulta agregada;
:Mostrar KPIs y gráficos;
:Exportar CSV/PDF si se solicita;
stop

newpage
title Actividad: Asistente/Akinator de celulares (opcional)
start
:Usuario abre "Tu celular deseado"/Akinator;
repeat
  :Responder pregunta sobre uso/presupuesto/preferencias;
  :Refinar set de candidatos;
repeat while (¿Más preguntas necesarias?) is (sí)
if (¿Candidatos suficientes?) then (sí)
  :Mostrar recomendaciones ordenadas;
  :Permitir comparar/agregar al carrito;
else (no)
  :Solicitar ampliar presupuesto o criterios;
endif
stop

newpage
title Actividad: WhatsApp notificaciones y consultas
start
:Evento (pedido pagado/envío actualizado);
:Generar mensaje templado;
:Enviar vía WhatsApp API;
:Registrar log de notificación;
if (Respuesta del cliente?) then (sí)
  :Webhook recibe mensaje;
  :Clasificar intención (estado pedido, soporte);
  :Responder automáticamente o escalar a humano;
endif
stop

@enduml
```
