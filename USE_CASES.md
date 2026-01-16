# 📘 Casos de Uso — Fonmania

Este documento presenta los principales casos de uso del sistema Fonmania, organizados por actores y roles. Incluye diagramas en formato Mermaid y notas de trazabilidad a rutas y APIs existentes en el código.

---

## 1) Vista General — Cliente y Sistemas Externos

```mermaid
%%{init: {'theme': 'default'}}%%
graph TD
    title["Fonmania - Casos de Uso (Vista General)"]

    subgraph Actors
      A[Cliente]
      EXT1[Sistema de Pago]
      EXT2[WhatsApp]
    end

    subgraph Sistema["Sistema Fonmania (Frontend + API Next.js)"]
      UC_Browse((Navegar Catálogo))
      UC_Search((Buscar/Filtrar Productos))
      UC_View((Ver Detalle de Producto))
      UC_AddCart((Añadir al Carrito))
      UC_Cart((Gestionar Carrito))
      UC_Checkout((Checkout))
      UC_Payment((Pagar Pedido))
      UC_WA_Product((Consultar por WhatsApp - Producto))
      UC_WA_Checkout((Enviar Pedido por WhatsApp))
      UC_Register((Registrarse))
      UC_Login((Iniciar Sesión))
      UC_ViewOrders((Ver Pedidos))
      UC_ViewOrderDetail((Ver Detalle de Pedido))
      UC_Profile((Gestionar Perfil))
      UC_Addresses((Gestionar Direcciones))
    end

    %% Relaciones Cliente
    A --> UC_Browse
    A --> UC_Search
    A --> UC_View
    A --> UC_AddCart
    A --> UC_Cart
    A --> UC_Checkout
    A --> UC_Register
    A --> UC_Login
    A --> UC_ViewOrders
    A --> UC_ViewOrderDetail
    A --> UC_Profile
    A --> UC_Addresses
    A --> UC_WA_Product
    A --> UC_WA_Checkout

    %% Relaciones externas
    UC_Payment --- EXT1
    UC_WA_Product --- EXT2
    UC_WA_Checkout --- EXT2

    %% Inclusiones / Extensiones
    UC_Checkout --> UC_Payment
    UC_View --> UC_WA_Product
    UC_Checkout --> UC_WA_Checkout
```

---

## 2) Vista de Administración — Admin, Supervisor, Vendedor

```mermaid
%%{init: {'theme': 'default'}}%%
graph TD
    title["Fonmania - Casos de Uso (Administración)"]

    subgraph Roles
      ADM[Administrador]
      SUP[Supervisor]
      VEN[Vendedor]
    end

    subgraph AdminSystem["Panel /admin (Rutas protegidas con JWT)"]
      UC_AdminLogin((Login Admin))
      UC_Dashboard((Ver Dashboard / Métricas))
      UC_ManageProducts((Gestionar Productos))
      UC_ManageInventory((Gestionar Inventario))
      UC_ManageOrders((Gestionar Pedidos))
      UC_ViewCustomers((Ver Clientes))
      UC_Analytics((Métricas: Ingresos, Pedidos, Clientes nuevos, Productos vendidos))
    end

    %% Permisos
    ADM --> UC_AdminLogin
    ADM --> UC_Dashboard
    ADM --> UC_ManageProducts
    ADM --> UC_ManageInventory
    ADM --> UC_ManageOrders
    ADM --> UC_ViewCustomers
    ADM --> UC_Analytics

    SUP --> UC_AdminLogin
    SUP --> UC_Dashboard
    SUP --> UC_ManageInventory
    SUP --> UC_ManageOrders
    SUP -.-> UC_ManageProducts

    VEN --> UC_AdminLogin
    VEN --> UC_ManageOrders
    VEN -.-> UC_Dashboard

    %% Relaciones internas
    UC_Dashboard --> UC_Analytics
```

---

## 3) Trazabilidad rápida a rutas y APIs del proyecto

- Cliente — Autenticación
  - `POST /api/auth/login` → login de clientes (`src/app/api/auth/login/route.ts`)
  - JWT en cookie HttpOnly + localStorage para flujos cliente (modo dev con fallback `devsecret`)
  - Middleware protege rutas de `src/app/account/`

- Cliente — Cuenta
  - `GET /api/account/orders` y `GET /api/account/orders/[id]` → ver pedidos y detalle
  - `GET|PATCH /api/account/profile` → gestionar perfil
  - `GET|POST /api/account/addresses` y `PATCH|DELETE /api/account/addresses/[id]` → gestionar direcciones

- Productos
  - `GET /api/productos` → listado de productos reales desde BD (`src/app/api/productos/route.ts`)
  - `GET /api/products/[id]` → detalle por ID con Prisma y fallback en dev

- WhatsApp
  - Botón flotante global y enlaces `wa.me` en páginas de producto y checkout
  - En checkout se envía carrito con productos, cantidades y total al número `+51 935 881 969`

- Administración
  - Panel `/admin` protegido por middleware/JWT
  - Métricas: `GET /api/admin/metrics/summary` devuelve ingresos, pedidos, nuevos clientes, productos vendidos y ventas por día (con datos demo en dev)

---

## 4) Notas
- Los diagramas están en formato Mermaid y pueden renderizarse directamente en VSCode (con extensión Mermaid), GitLab, GitHub (preview) u otras herramientas.
- Si prefieres imágenes estáticas (PNG/SVG), puedo exportarlas y añadirlas al directorio `public/`.
- Si hay cambios en rutas o permisos, recuerda actualizar los nodos del diagrama y esta sección de trazabilidad.

---

## 5) Diagrama por Actor — Cliente

```mermaid
%%{init: {'theme': 'default'}}%%
graph TD
  A[Cliente]
  subgraph Sistema["Fonmania (Frontend + API)"]
    UC_Browse((Navegar Catálogo))
    UC_Search((Buscar/Filtrar Productos))
    UC_View((Ver Detalle de Producto))
    UC_AddCart((Añadir al Carrito))
    UC_Cart((Gestionar Carrito))
    UC_Checkout((Checkout))
    UC_WA_Product((Consultar por WhatsApp - Producto))
    UC_WA_Checkout((Enviar Pedido por WhatsApp))
    UC_Register((Registrarse))
    UC_Login((Iniciar Sesión))
    UC_ViewOrders((Ver Pedidos))
    UC_OrderDetail((Ver Detalle de Pedido))
    UC_Profile((Gestionar Perfil))
    UC_Addresses((Gestionar Direcciones))
  end

  A --> UC_Browse
  A --> UC_Search
  A --> UC_View
  A --> UC_AddCart
  A --> UC_Cart
  A --> UC_Checkout
  A --> UC_Register
  A --> UC_Login
  A --> UC_ViewOrders
  A --> UC_OrderDetail
  A --> UC_Profile
  A --> UC_Addresses
  A --> UC_WA_Product
  A --> UC_WA_Checkout

  UC_View --> UC_WA_Product
  UC_Checkout --> UC_WA_Checkout
```

— Rutas/API relevantes: `/api/productos`, `/api/products/[id]`, `/api/auth/login`, `/api/account/*`.

---

## 6) Diagrama por Actor — Administrador

```mermaid
%%{init: {'theme': 'default'}}%%
graph TD
  ADM[Administrador]
  subgraph AdminSystem["Panel /admin (JWT protegido)"]
    UC_AdminLogin((Login Admin))
    UC_Dashboard((Ver Dashboard / Métricas))
    UC_ManageProducts((Gestionar Productos))
    UC_ManageInventory((Gestionar Inventario))
    UC_ManageOrders((Gestionar Pedidos))
    UC_ViewCustomers((Ver Clientes))
    UC_Analytics((Ver Analíticas))
    UC_Settings((Configurar Ajustes))
  end

  ADM --> UC_AdminLogin
  ADM --> UC_Dashboard
  ADM --> UC_ManageProducts
  ADM --> UC_ManageInventory
  ADM --> UC_ManageOrders
  ADM --> UC_ViewCustomers
  ADM --> UC_Analytics
  ADM --> UC_Settings

  UC_Dashboard --> UC_Analytics
```

— Rutas/API relevantes: `/admin`, `/api/admin/metrics/summary`, `/api/admin/*` (gestión), `/api/admin/settings`.

---

## 7) Diagrama por Actor — Supervisor

```mermaid
%%{init: {'theme': 'default'}}%%
graph TD
  SUP[Supervisor]
  subgraph AdminSystem["Panel /admin (JWT protegido)"]
    UC_AdminLogin((Login Admin))
    UC_Dashboard((Ver Dashboard))
    UC_ManageInventory((Gestionar Inventario))
    UC_ManageOrders((Gestionar Pedidos))
    UC_ViewCustomers((Ver Clientes))
  end

  SUP --> UC_AdminLogin
  SUP --> UC_Dashboard
  SUP --> UC_ManageInventory
  SUP --> UC_ManageOrders
  SUP --> UC_ViewCustomers
```

— Rutas/API relevantes: `/admin`, endpoints de inventario y pedidos bajo `/api/admin/*` según permisos.

---

## 8) Diagrama por Actor — Vendedor

```mermaid
%%{init: {'theme': 'default'}}%%
graph TD
  VEN[Vendedor]
  subgraph AdminSystem["Panel /admin (JWT protegido)"]
    UC_AdminLogin((Login Admin))
    UC_ManageOrders((Gestionar Pedidos))
    UC_ViewCustomers((Ver Clientes))
  end

  VEN --> UC_AdminLogin
  VEN --> UC_ManageOrders
  VEN --> UC_ViewCustomers
```

— Rutas/API relevantes: `/admin`, endpoints de pedidos y clientes bajo `/api/admin/*` con permisos restringidos.
