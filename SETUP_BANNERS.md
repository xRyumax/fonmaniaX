# 🚀 Setup Rápido - Módulo de Banners

## Comandos a Ejecutar (en orden)

### 1. Instalar dependencia
```bash
npm install @radix-ui/react-switch
```

### 2. Crear migración de base de datos
```bash
npx prisma migrate dev --name add_banner_model
```

### 3. Generar cliente de Prisma
```bash
npx prisma generate
```

### 4. Reiniciar servidor
```bash
npm run dev
```

---

## ✅ Verificación

Después de ejecutar los comandos:

1. **Acceder al panel de banners**:
   - Ir a http://localhost:3000/admin
   - Login como admin
   - Click en "Banners" en el menú lateral

2. **Crear banner de prueba**:
   - Click en "Nuevo Banner"
   - Llenar:
     - Título: "Oferta Especial"
     - Imagen: https://via.placeholder.com/1920x600/7100E4/ffffff?text=Banner+de+Prueba
     - Orden: 0
     - Activo: Sí
   - Click en "Crear Banner"

3. **Ver en frontend**:
   - Agregar `<BannerCarousel />` a tu página principal
   - Ejemplo en `src/app/page.tsx`:

```tsx
import { BannerCarousel } from '@/components/BannerCarousel'

export default function Home() {
  return (
    <main>
      <section className="container mx-auto px-4 py-8">
        <BannerCarousel />
      </section>
      {/* Resto del contenido */}
    </main>
  )
}
```

---

## 📝 Notas

- Los errores de TypeScript sobre `prisma.banner` se resolverán después de ejecutar la migración
- El componente Switch requiere `@radix-ui/react-switch`
- Los banners se muestran automáticamente si están activos y dentro del rango de fechas

---

## 🎯 URLs del Módulo

- **Admin - Listado**: http://localhost:3000/admin/banners
- **Admin - Nuevo**: http://localhost:3000/admin/banners/nuevo
- **API Pública**: http://localhost:3000/api/banners
- **API Admin**: http://localhost:3000/api/admin/banners

---

## 🐛 Troubleshooting

### Error: "Property 'banner' does not exist"
**Solución**: Ejecutar `npx prisma generate`

### Error: "Cannot find module '@radix-ui/react-switch'"
**Solución**: Ejecutar `npm install @radix-ui/react-switch`

### No se muestran banners en el frontend
**Verificar**:
1. ¿Hay banners activos en `/admin/banners`?
2. ¿Agregaste `<BannerCarousel />` a tu página?
3. ¿Las fechas de inicio/fin son correctas?
