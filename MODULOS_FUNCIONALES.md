# Módulos Funcionales - Fonmania

## Páginas (App Router)
- **Catálogo de Celulares** (`/catalogo-celulares`)
  - Búsqueda por texto, filtro por precio y marca.
  - Orden por defecto “Más vendidos”.
  - Paginación incremental: 8 iniciales + “Ver más” (+8).
  - Cards con imagen, precio, marca, carrito y detalles.
  - Archivo: `src/app/catalogo-celulares/page.tsx`.

- **Michiofertas** (`/michiofertas`)
  - Destacados/Ofertas/Populares (diseño dorado).
  - Ordena por “Más vendidos”.
  - 8 iniciales + “Ver más” (+8).
  - % OFF si hay `precioAnterior`.
  - Archivo: `src/app/michiofertas/page.tsx`.

- **Tu Celular Deseado (Akinator)** (`/tu-celular-deseado`)
  - 10 preguntas con 3 mascotas (Max, Nia, Fon).
  - Recomendación con IA (Ollama) + fallback local.
  - Resultados con % de match, razones, CTA de compra.
  - Archivos: `src/components/akinator/*`.

- **Celular a Cuotas** (`/celular-a-cuotas`)
  - Calculadora: 3, 6, 12, 18, 24 meses.
  - Selector de producto, resumen y cronograma.
  - Archivo: `src/app/celular-a-cuotas/page.tsx`.

- **Inicio** (`/`)
  - Hero con 4 botones: Catálogo de Celulares, Michiofertas, Tu Celular Deseado, Celular a Cuotas.
  - Sección de productos: 8 iniciales + “Ver más” (+8).
  - Sin categoría preseleccionada.
  - Archivos: `src/components/hero-section.tsx`, `src/components/product-section.tsx`.

- **Detalle de Producto** (`/product/[id]`)
  - Muestra nombre, precio, imágenes normalizadas, CTA de carrito.
  - Navegación desde listados.
  - Carpeta: `src/app/product/[id]/` (si aplica en el repo).

- **Checkout** (`/checkout`)
  - Formulario completo: datos cliente, envío, pago.
  - Validación de stock en tiempo real.
  - Códigos promocionales (ej: `descuento10`).
  - Integración con WhatsApp.
  - Procesa pedido vía `/api/checkout`.
  - Archivo: `src/app/checkout/page.tsx`.

- **Confirmación de Pedido** (`/order-confirmation/[id]`)
  - Página pública (sin auth requerida).
  - Resumen completo del pedido.
  - Información de envío y próximos pasos.
  - Archivo: `src/app/order-confirmation/[id]/page.tsx`.

## Componentes clave
- **Akinator**: `AkinatorFlow.tsx`, `QuestionCard.tsx`, `ProgressBar.tsx`, `ResultsPage.tsx`, `questions.ts`, `matchingEngine.ts`.
- **UI**: Cards, Badges, Buttons, Inputs (shadcn/ui), animaciones (Framer Motion).
- **Home**: `hero-section.tsx`, `product-section.tsx` (chips, filtros, “Ver más”).
- **Carrito**: `CartContext` (integrado en listings y resultados).
- **Carrito Lateral**: `src/components/cart/CartSidebar.tsx` (diseño moderno, cantidades, checkout CTA).
- **WhatsApp/Chatbot**: `src/components/WhatsAppFloat.tsx` (tabs WhatsApp y Chat IA vía `/api/chat`).

## API Endpoints
- **Productos** `GET /api/productos`
  - Parámetros: `tipo`, `q`, `marca`, `page`, `pageSize`.
  - Respuesta incluye: `imagenes` normalizadas, `vendidos`, `precioAnterior`, `meta`, `stock`.
  - Archivo: `src/app/api/productos/route.ts`.

- **Akinator Recomendación (IA)** `POST /api/akinator/recommend`
  - Body: `{ answers: Record<string,Answer>, topK?: number }`.
  - Construye contexto desde Prisma (solo CELULAR con stock) y consulta a Ollama.
  - Retorna `{ results: [{ product, matchPercentage, matchedCriteria }] }`.
  - Archivo: `src/app/api/akinator/recommend/route.ts`.

- **Chat de Catálogo (IA)** `POST /api/chat`
  - Usa catálogo como contexto para responder consultas libres.
  - Archivo: `src/app/api/chat/route.ts`.

- **Admin API** (`/api/admin/*`)
  - Customers: `GET/POST /api/admin/customers`.
  - Inventory: `GET/POST /api/admin/inventory`, import masivo.
  - Metrics: `GET /api/admin/metrics/*` (sales, summary, categories).
  - Orders: `GET/PUT /api/admin/orders`, `GET /api/admin/orders/[id]`.
  - Products: `GET/POST /api/admin/products`, `GET/PUT /api/admin/products/[id]`.
  - Reports: `GET /api/admin/reports/summary`.
  - Settings/Stores/Users: endpoints dedicados.

- **Auth API** (`/api/auth/*`)
  - Login/Register/Logout y Google OAuth (`/api/auth/google`).

- **Account API** (`/api/account/*`)
  - Profile, Orders, Addresses (CRUD y `[/id]`).

- **Checkout API** (`/api/checkout`)
  - `POST /api/checkout`: Procesa pedidos completos.
  - Valida stock, crea/busca cliente, registra dirección.
  - Crea venta e items, actualiza inventario automáticamente.
  - Archivo: `src/app/api/checkout/route.ts`.

- **Orders Public API** (`/api/orders/[id]/public`)
  - `GET`: Consulta pública de pedido sin autenticación.
  - Archivo: `src/app/api/orders/[id]/public/route.ts`.

## Estado/Contexto
- **CartContext**: añadir al carrito desde catálogos, resultados Akinator, etc.
  - Archivo: `src/context/CartContext.tsx` (si aplica en el repo).

## Base de Datos y Scripts
- **Prisma + PostgreSQL**
  - Modelos: `Producto`, `Marca`, `Categoria`, `Inventario`, `meta` (JSON), `marcaEntidad` y `categoria` como relaciones.
  - Esquema: `prisma/schema.prisma`.

- **Importador MySQL → Prisma**: `scripts/import-productos-from-sql.js`
  - Parse de `producto.sql`.
  - Upsert de `Marca` y `Categoria`.
  - Conecta `Producto` a `marcaEntidad`/`categoria`.
  - Corrige marcas: mapeo `marcaId` → nombre humano + inferencia por nombre del producto.
  - Guarda `Producto.marca` con el nombre legible y normaliza imágenes/meta.
  - Crea/actualiza inventario base por tienda.

- **Asegurador de Inventario**: `scripts/ensure-inventory.js`
  - Verifica que todos los productos tengan inventario.
  - Crea tienda por defecto si no existe.
  - Asigna stock inicial (15 celulares, 30 accesorios).
  - Actualiza productos sin stock.

## Integración IA (Ollama)
- Variables: `OLLAMA_BASE_URL`, `OLLAMA_MODEL` (p.ej., `llama3.1:8b`).
- Usos:
  - `POST /api/akinator/recommend`: selección de celular deseado.
  - `POST /api/chat`: chat con contexto de catálogo.
- Fallback: si Ollama falla, Akinator usa `matchingEngine.ts`.

## UX/UI y comportamiento común
- **Estilo**: TailwindCSS, gradiente púrpura, glassmorphism, responsive.
- **Animaciones**: Framer Motion.
- **Estados**: loading y empty en listados.
- **Paginación incremental**: Home, Catálogo, Michiofertas (8 + “Ver más”).
- **Media**: Soporte de videos MP4 para mascotas (Max/Nia/Fon) en Akinator (`/max.mp4`, `/nia.mp4`, `/fon.mp4`).

## Configuración
- **Imágenes remotas**: `next.config.ts` con `remotePatterns` y hosts ampliables por `ALLOWED_IMAGE_HOSTS` en `.env.local`.
- **Rutas y navegación**: hero con 4 CTA alineadas a las páginas principales.

## Secciones de Admin (UI)
- **Dashboard**: `src/app/admin/page.tsx` (stats, ventas, recientes).
- **Productos**: `src/app/admin/products` (listado, acciones, fixes de keys).
- **Pedidos**: `src/app/admin/orders` (tabla sin claves duplicadas, dedupe de datos).
- **Inventario**: `src/app/admin/inventory` (import y gestión).
- **Reportes**: `src/app/admin/reports`.
- **Ajustes**: `src/app/admin/settings`.
- **Login Admin**: `src/app/admin/login`.

## Utilidades/Docs
- `AKINATOR_SETUP_COMPLETO.md`: guía del sistema Akinator.
- `NUEVAS_PAGINAS_README.md`: resumen de páginas creadas.
- `DIAGRAMAS_DESPLIEGUE_Y_ACTIVIDADES.md`: diagramas Mermaid de despliegue y actividades.
- `FLUJO_PEDIDOS_ENVIOS.md`: documentación completa del sistema de pedidos y envíos.

---
Si quieres, puedo añadir capturas o GIFs de cada módulo y enlazarlos aquí, o generar un índice navegable al inicio del documento.
