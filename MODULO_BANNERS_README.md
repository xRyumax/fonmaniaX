# 📢 Módulo de Gestión de Banners Publicitarios

## ✅ Implementación Completa

Sistema completo de gestión de banners publicitarios para el panel de administración de Fonmania.

---

## 🎯 Características

### Panel de Administración
- ✅ Listado de banners con filtros (Todos, Activos, Inactivos)
- ✅ Crear, editar y eliminar banners
- ✅ Activar/desactivar banners con un click
- ✅ Ordenar banners (prioridad de visualización)
- ✅ Programación de fechas (inicio y fin)
- ✅ Vista previa de imágenes
- ✅ Gestión de enlaces (URLs de destino)

### Frontend Público
- ✅ Carrusel automático de banners
- ✅ Navegación manual (flechas)
- ✅ Indicadores de posición
- ✅ Transiciones suaves
- ✅ Responsive design
- ✅ Enlaces clickeables

---

## 📁 Archivos Creados

### 1. Base de Datos
**`prisma/schema.prisma`** - Modelo Banner:
```prisma
model Banner {
  id            String   @id @default(cuid())
  titulo        String   @db.VarChar(200)
  descripcion   String?  @db.Text
  imagen        String   @db.VarChar(500)
  enlace        String?  @db.VarChar(500)
  orden         Int      @default(0)
  activo        Boolean  @default(true)
  fechaInicio   DateTime?
  fechaFin      DateTime?
  creadoEn      DateTime @default(now())
  actualizadoEn DateTime @updatedAt

  @@index([activo, orden])
}
```

### 2. API Endpoints

#### Admin (Protegidos)
- **`src/app/api/admin/banners/route.ts`**
  - `GET /api/admin/banners` - Listar todos los banners
  - `POST /api/admin/banners` - Crear nuevo banner

- **`src/app/api/admin/banners/[id]/route.ts`**
  - `GET /api/admin/banners/[id]` - Obtener banner por ID
  - `PATCH /api/admin/banners/[id]` - Actualizar banner
  - `DELETE /api/admin/banners/[id]` - Eliminar banner

#### Público
- **`src/app/api/banners/route.ts`**
  - `GET /api/banners` - Obtener banners activos (con filtro de fechas)

### 3. Páginas de Administración

- **`src/app/admin/banners/page.tsx`**
  - Listado de banners
  - Filtros (Todos, Activos, Inactivos)
  - Acciones rápidas (Activar/Desactivar, Editar, Eliminar)
  - Control de orden (flechas arriba/abajo)
  - Badges de estado (Activo, Inactivo, Expirado, Programado)

- **`src/app/admin/banners/nuevo/page.tsx`**
  - Formulario de creación
  - Vista previa de imagen
  - Configuración de orden
  - Switch de activación
  - Programación de fechas (opcional)

### 4. Componentes Frontend

- **`src/components/BannerCarousel.tsx`**
  - Carrusel automático (cambio cada 5 segundos)
  - Navegación manual con flechas
  - Indicadores de posición
  - Overlay con gradiente
  - Enlaces clickeables
  - Responsive

- **`src/components/ui/switch.tsx`**
  - Componente Switch de shadcn/ui
  - Para activar/desactivar banners

### 5. Actualización del Layout Admin

- **`src/app/admin/layout.tsx`**
  - Agregado item "Banners" al menú lateral
  - Icono: ImageIcon
  - Ruta: `/admin/banners`

---

## 🚀 Instalación y Configuración

### Paso 1: Instalar dependencia faltante
```bash
npm install @radix-ui/react-switch
```

### Paso 2: Crear migración de base de datos
```bash
npx prisma migrate dev --name add_banner_model
```

### Paso 3: Generar cliente de Prisma
```bash
npx prisma generate
```

### Paso 4: Reiniciar servidor
```bash
npm run dev
```

---

## 📊 Estructura de Datos

### Modelo Banner

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `id` | String | ID único (cuid) |
| `titulo` | String | Título del banner (máx 200 chars) |
| `descripcion` | String? | Descripción opcional |
| `imagen` | String | URL de la imagen (máx 500 chars) |
| `enlace` | String? | URL de destino al hacer click |
| `orden` | Int | Orden de visualización (menor = mayor prioridad) |
| `activo` | Boolean | Estado del banner |
| `fechaInicio` | DateTime? | Fecha de inicio (opcional) |
| `fechaFin` | DateTime? | Fecha de fin (opcional) |
| `creadoEn` | DateTime | Fecha de creación |
| `actualizadoEn` | DateTime | Última actualización |

---

## 🎨 Uso en el Frontend

### Agregar el carrusel a cualquier página:

```tsx
import { BannerCarousel } from '@/components/BannerCarousel'

export default function HomePage() {
  return (
    <div>
      <BannerCarousel />
      {/* Resto del contenido */}
    </div>
  )
}
```

### Ejemplo de integración en homepage:

```tsx
// src/app/page.tsx
import { BannerCarousel } from '@/components/BannerCarousel'
import { HeroSection } from '@/components/hero-section'

export default function Home() {
  return (
    <main>
      {/* Banners publicitarios */}
      <section className="container mx-auto px-4 py-8">
        <BannerCarousel />
      </section>

      {/* Hero Section */}
      <HeroSection />
      
      {/* Resto del contenido */}
    </main>
  )
}
```

---

## 🧪 Cómo Usar el Módulo

### 1. Acceder al Panel de Banners
1. Iniciar sesión como administrador
2. Ir a `/admin`
3. Click en "Banners" en el menú lateral

### 2. Crear un Nuevo Banner
1. Click en "Nuevo Banner"
2. Llenar el formulario:
   - **Título**: Nombre del banner (requerido)
   - **Descripción**: Texto adicional (opcional)
   - **URL de Imagen**: Link a la imagen (requerido)
     - Recomendado: 1920x600px (formato 16:5)
   - **Enlace**: URL de destino al hacer click (opcional)
   - **Orden**: Número de prioridad (0 = primero)
   - **Estado**: Activar o desactivar
   - **Programación**: Fechas de inicio y fin (opcional)
3. Click en "Crear Banner"

### 3. Gestionar Banners Existentes
- **Activar/Desactivar**: Click en el icono de ojo
- **Editar**: Click en el icono de lápiz
- **Eliminar**: Click en el icono de basura
- **Cambiar orden**: Usar flechas arriba/abajo

### 4. Filtrar Banners
- **Todos**: Muestra todos los banners
- **Activos**: Solo banners activos
- **Inactivos**: Solo banners inactivos

---

## 🎯 Estados del Banner

### Badges de Estado

1. **Activo** (verde)
   - Banner está activado
   - Se muestra en el frontend (si cumple fechas)

2. **Inactivo** (gris)
   - Banner está desactivado
   - No se muestra en el frontend

3. **Expirado** (rojo)
   - `fechaFin` ha pasado
   - No se muestra aunque esté activo

4. **Programado** (azul)
   - `fechaInicio` es futura
   - No se muestra hasta que llegue la fecha

---

## 🔍 Lógica de Visualización

### En el Frontend (API Pública)

Un banner se muestra si cumple **TODAS** estas condiciones:

1. ✅ `activo = true`
2. ✅ Fecha actual está dentro del rango:
   - Si tiene `fechaInicio` y `fechaFin`: `fechaInicio <= HOY <= fechaFin`
   - Si solo tiene `fechaInicio`: `fechaInicio <= HOY`
   - Si no tiene fechas: Siempre se muestra

### Orden de Visualización

Los banners se ordenan por:
1. **Orden** (ascendente): Menor número = mayor prioridad
2. **Fecha de creación** (descendente): Más recientes primero

---

## 📸 Recomendaciones de Imágenes

### Dimensiones
- **Óptimo**: 1920x600px (ratio 16:5)
- **Mínimo**: 1200x400px
- **Máximo**: 2400x800px

### Formato
- **Preferido**: JPG (mejor compresión)
- **Alternativo**: PNG (si necesitas transparencia)
- **Peso**: Máximo 500KB (para carga rápida)

### Hosting
- Puedes usar servicios como:
  - Cloudinary
  - ImgBB
  - AWS S3
  - O subir a tu propio servidor

---

## 🛠️ Personalización

### Cambiar tiempo de rotación del carrusel

En `src/components/BannerCarousel.tsx`, línea 33:

```tsx
const interval = setInterval(() => {
  setCurrentIndex((prev) => (prev + 1) % banners.length)
}, 5000) // Cambiar este valor (en milisegundos)
```

### Cambiar altura del banner

En `src/components/BannerCarousel.tsx`, línea 64:

```tsx
<div className="relative w-full h-[400px] rounded-xl overflow-hidden group">
  {/* Cambiar h-[400px] a la altura deseada */}
</div>
```

### Personalizar estilos del carrusel

Puedes modificar:
- Colores del overlay (línea 73)
- Tamaño del texto (líneas 77-78)
- Estilo de las flechas (líneas 97-110)
- Indicadores (líneas 115-127)

---

## 🔐 Seguridad

### Endpoints Protegidos
- Todos los endpoints de `/api/admin/banners/*` requieren autenticación de administrador
- Se usa `requireAdmin(req)` para validar permisos

### Validaciones
- Título e imagen son requeridos
- URLs se validan en el frontend (type="url")
- Fechas se convierten a objetos Date en el backend

---

## 📊 Casos de Uso

### 1. Oferta Flash (24 horas)
```
Título: "Flash Sale - 50% OFF en Samsung Galaxy"
Imagen: banner-flash-sale.jpg
Enlace: /michiofertas
Orden: 0 (máxima prioridad)
Activo: Sí
Fecha Inicio: 2025-10-27 00:00
Fecha Fin: 2025-10-28 00:00
```

### 2. Campaña Permanente
```
Título: "Envío Gratis en Compras Mayores a S/. 500"
Imagen: banner-envio-gratis.jpg
Enlace: /catalogo-celulares
Orden: 5
Activo: Sí
Fecha Inicio: (vacío)
Fecha Fin: (vacío)
```

### 3. Promoción Futura
```
Título: "Black Friday - Hasta 70% OFF"
Imagen: banner-black-friday.jpg
Enlace: /michiofertas
Orden: 0
Activo: Sí
Fecha Inicio: 2025-11-24 00:00
Fecha Fin: 2025-11-27 23:59
```

---

## ✅ Checklist de Implementación

- [x] Modelo de base de datos (Banner)
- [x] API endpoints admin (CRUD completo)
- [x] API endpoint público (GET banners activos)
- [x] Página de listado de banners
- [x] Página de creación de banners
- [x] Componente BannerCarousel
- [x] Componente Switch
- [x] Integración en menú admin
- [ ] Ejecutar migración de BD
- [ ] Instalar @radix-ui/react-switch
- [ ] Agregar BannerCarousel a homepage
- [ ] Crear primer banner de prueba

---

## 🚀 Próximos Pasos

1. **Ejecutar comandos de instalación**:
   ```bash
   npm install @radix-ui/react-switch
   npx prisma migrate dev --name add_banner_model
   npx prisma generate
   npm run dev
   ```

2. **Crear primer banner**:
   - Ir a `/admin/banners`
   - Click en "Nuevo Banner"
   - Llenar formulario
   - Guardar

3. **Agregar carrusel a homepage**:
   - Editar `src/app/page.tsx`
   - Importar `BannerCarousel`
   - Agregar componente

4. **Probar funcionalidad**:
   - Crear varios banners
   - Activar/desactivar
   - Cambiar orden
   - Ver en frontend

---

## 📞 Soporte

Si encuentras algún problema:

1. Verifica que la migración se ejecutó correctamente
2. Asegúrate de que Prisma generó el cliente
3. Revisa la consola del navegador para errores
4. Verifica que el usuario tenga permisos de admin

---

**Última actualización**: 27 de octubre, 2025
