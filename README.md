# 📱 Fonmania - E-commerce Platform

**Fonmania** es una plataforma de e-commerce especializada en la venta de celulares y accesorios, desarrollada con Next.js 15 y tecnologías modernas. La aplicación incluye gestión de inventario, sistema de usuarios con roles, integración con WhatsApp y una interfaz moderna y responsiva.

## 🚀 Características Principales

- **🛒 E-commerce Completo**: Catálogo de productos, carrito de compras, checkout
- **📱 WhatsApp Integration**: Botón flotante y enlaces directos para soporte al cliente
- **👥 Sistema de Usuarios**: Autenticación con roles (Admin, Supervisor, Vendedor)
- **📦 Gestión de Inventario**: Control de stock por tienda
- **🏪 Multi-tienda**: Soporte para múltiples ubicaciones
- **💳 Gestión de Ventas**: Seguimiento completo del proceso de venta
- **🎨 UI Moderna**: Interfaz responsive con Tailwind CSS y componentes Radix UI
- **🔍 Búsqueda y Filtros**: Sistema avanzado de búsqueda de productos

## 🛠️ Tecnologías Utilizadas

- **Frontend**: Next.js 15, React 19, TypeScript
- **Styling**: Tailwind CSS, Framer Motion, Lucide Icons
- **UI Components**: Radix UI (Dialog, Select, Tabs, etc.)
- **Base de Datos**: PostgreSQL con Prisma ORM
- **Autenticación**: JWT con bcryptjs
- **Carousel**: Embla Carousel
- **Desarrollo**: Turbopack para desarrollo rápido

## 📋 Requisitos Previos

- Node.js 18+ 
- PostgreSQL 14+
- npm, yarn, pnpm o bun

## ⚡ Instalación y Configuración

### 1. Clonar el repositorio
```bash
git clone <repository-url>
cd fonmani
```

### 2. Instalar dependencias
```bash
npm install
# o
yarn install
# o
```

### 3. Configurar variables de entorno
Copia el archivo de ejemplo y configura las variables:
```bash
cp env.example .env
```

Edita el archivo `.env` con tus configuraciones:
```env
# Database
DATABASE_URL="postgresql://usuario:password@localhost:5432/fonmania"

# JWT Secret (genera una clave segura)
JWT_SECRET="tu_jwt_secret_muy_seguro_aqui"

# Google OAuth (opcional)
NEXT_PUBLIC_GOOGLE_CLIENT_ID="tu_google_client_id"
GOOGLE_CLIENT_SECRET="tu_google_client_secret"

# WhatsApp
WHATSAPP_PHONE="+51935881969"
```

### 4. Configurar la base de datos
```bash
# Generar el cliente de Prisma
npx prisma generate

# Ejecutar migraciones
npx prisma db push

# Poblar la base de datos con datos de ejemplo
npm run seed
```

### 5. Ejecutar en modo desarrollo
```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

## 🗄️ Esquema de Base de Datos

### Entidades Principales

- **Tienda**: Información de las tiendas físicas
- **Usuario**: Sistema de usuarios con roles (Admin, Supervisor, Vendedor)
- **Producto**: Catálogo de celulares y accesorios
- **Inventario**: Control de stock por tienda
- **Venta**: Registro de transacciones
- **Cliente**: Información de clientes
- **Categoria**: Organización de productos

### Tipos de Productos
- `CELULAR`: Teléfonos móviles
- `ACCESORIO`: Accesorios y complementos

### Estados de Venta
- `PENDIENTE`: Venta en proceso
- `COMPLETADA`: Venta finalizada
- `CANCELADA`: Venta cancelada

## 📱 Integración WhatsApp

La aplicación incluye integración completa con WhatsApp:

- **Botón Flotante**: Widget flotante en todas las páginas
- **Checkout**: Envío automático de detalles del carrito
- **Productos**: Enlaces directos desde páginas de producto
- **Soporte**: Mensajes predefinidos para atención al cliente

## 🚀 Scripts Disponibles

```bash
# Desarrollo con Turbopack
npm run dev

# Construcción para producción
npm run build

# Ejecutar en producción
npm run start

# Linting
npm run lint

# Poblar base de datos
npm run seed
```

## 🔧 Gestión de Base de Datos

```bash
# Abrir Prisma Studio
npx prisma studio

# Resetear base de datos
npx prisma db reset

# Ver estado de migraciones
npx prisma migrate status

# Generar nueva migración
npx prisma migrate dev --name descripcion_cambio
```

## 📁 Estructura del Proyecto

```
fonmani/
├── src/
│   ├── app/                 # App Router de Next.js
│   │   ├── api/            # API Routes
│   │   ├── auth/           # Páginas de autenticación
│   │   ├── products/       # Páginas de productos
│   │   └── checkout/       # Proceso de compra
│   ├── components/         # Componentes reutilizables
│   │   ├── ui/            # Componentes de UI base
│   │   └── layout/        # Componentes de layout
│   ├── context/           # Contextos de React
│   ├── hooks/             # Custom hooks
│   └── lib/               # Utilidades y configuraciones
├── prisma/
│   ├── schema.prisma      # Esquema de base de datos
│   └── seed.js           # Datos de ejemplo
├── public/               # Archivos estáticos
└── package.json         # Dependencias y scripts
```

## 🌐 Despliegue

### Vercel (Recomendado)
1. Conecta tu repositorio a Vercel
2. Configura las variables de entorno
3. Despliega automáticamente

### Variables de Entorno para Producción
Asegúrate de configurar todas las variables de entorno en tu plataforma de despliegue:
- `DATABASE_URL`
- `JWT_SECRET`
- `WHATSAPP_PHONE`
- Variables de Google OAuth (si se usa)

## 🤝 Contribución

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto es privado y está destinado únicamente para uso interno de Fonmania.

## 📞 Soporte

Para soporte técnico, contacta al equipo de desarrollo o abre un issue en el repositorio.

---

**Desarrollado con odio para Fonmania**

















































































































