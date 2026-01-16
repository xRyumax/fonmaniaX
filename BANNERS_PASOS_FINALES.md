# ✅ Módulo de Banners - Pasos Finales

## 🎉 Estado Actual

✅ **Completado**:
- [x] Dependencia `@radix-ui/react-switch` instalada
- [x] Migración de base de datos aplicada
- [x] Tabla `Banner` creada en PostgreSQL
- [x] Todos los archivos creados

⚠️ **Pendiente**:
- [ ] Regenerar cliente de Prisma (requiere detener servidor)
- [ ] Crear banners de ejemplo
- [ ] Agregar componente a homepage

---

## 🚀 Pasos Finales

### 1. Regenerar Cliente de Prisma

**Opción A - Detener y regenerar**:
```bash
# En la terminal del servidor, presiona Ctrl+C
# Luego ejecuta:
npx prisma generate
npm run dev
```

**Opción B - Simplemente reiniciar**:
```bash
# Detén el servidor (Ctrl+C)
# Reinicia:
npm run dev
```

### 2. Crear Banners de Ejemplo

```bash
node scripts/seed-banners.js
```

Esto creará 4 banners:
1. 🔥 Ofertas Especiales en Samsung Galaxy
2. 🚚 Envío Gratis
3. 💳 Financia tu Celular
4. 🎯 Encuentra tu Celular Ideal (programado)

### 3. Verificar en el Panel Admin

1. Ve a: http://localhost:3000/admin/banners
2. Deberías ver los 4 banners creados
3. Prueba:
   - Activar/desactivar banners
   - Editar un banner
   - Cambiar el orden
   - Crear un nuevo banner

### 4. Agregar Carrusel a la Homepage

Edita `src/app/page.tsx`:

```tsx
import { BannerCarousel } from '@/components/BannerCarousel'

export default function Home() {
  return (
    <main className="min-h-screen">
      {/* Banners Publicitarios */}
      <section className="container mx-auto px-4 py-8">
        <BannerCarousel />
      </section>

      {/* Resto del contenido existente */}
      {/* ... */}
    </main>
  )
}
```

---

## 🧪 Probar el Módulo

### Test 1: Panel Admin
- [ ] Acceder a `/admin/banners`
- [ ] Ver listado de banners
- [ ] Filtrar por Activos/Inactivos
- [ ] Crear nuevo banner
- [ ] Editar banner existente
- [ ] Cambiar orden con flechas
- [ ] Eliminar banner

### Test 2: API
- [ ] GET `/api/banners` - Ver banners activos
- [ ] GET `/api/admin/banners` - Ver todos (requiere auth)

### Test 3: Frontend
- [ ] Ver carrusel en homepage
- [ ] Navegación automática (cada 5 seg)
- [ ] Click en flechas
- [ ] Click en indicadores
- [ ] Click en banner (debe ir al enlace)

---

## 📊 Estructura de URLs

### Admin
- **Listado**: `/admin/banners`
- **Crear**: `/admin/banners/nuevo`
- **Editar**: `/admin/banners/[id]` (aún no implementado)

### API
- **Público**: `/api/banners`
- **Admin**: `/api/admin/banners`
- **Admin Individual**: `/api/admin/banners/[id]`

---

## 🎨 Personalización

### Cambiar tiempo de rotación
`src/components/BannerCarousel.tsx` línea 33:
```tsx
}, 5000) // Cambiar a 3000 para 3 segundos, etc.
```

### Cambiar altura del banner
`src/components/BannerCarousel.tsx` línea 64:
```tsx
<div className="relative w-full h-[400px]...">
  {/* Cambiar h-[400px] a h-[500px], etc. */}
</div>
```

---

## 🐛 Troubleshooting

### Error: "Property 'banner' does not exist"
**Causa**: Cliente de Prisma no regenerado
**Solución**: 
```bash
npx prisma generate
```

### No se muestran banners en frontend
**Verificar**:
1. ¿Hay banners activos? → `/admin/banners`
2. ¿Agregaste `<BannerCarousel />`? → Revisar código
3. ¿Las fechas son correctas? → Revisar fechaInicio/fechaFin

### Error al crear banner
**Verificar**:
1. Título e imagen son requeridos
2. URL de imagen es válida
3. Estás autenticado como admin

---

## 📝 Notas Importantes

1. **Imágenes**: Usa URLs públicas (Unsplash, Cloudinary, etc.)
2. **Dimensiones recomendadas**: 1920x600px (ratio 16:5)
3. **Peso máximo**: 500KB para carga rápida
4. **Orden**: Menor número = mayor prioridad (0 es el primero)
5. **Fechas**: Opcional, dejar vacío para banner permanente

---

## ✅ Checklist Final

- [ ] Servidor reiniciado
- [ ] Cliente de Prisma regenerado
- [ ] Banners de ejemplo creados
- [ ] Panel admin probado
- [ ] Carrusel agregado a homepage
- [ ] Frontend probado
- [ ] Todo funciona correctamente

---

## 🎯 Próximos Pasos Opcionales

1. **Página de edición**: Crear `/admin/banners/[id]/page.tsx`
2. **Upload de imágenes**: Integrar Cloudinary o similar
3. **Analytics**: Rastrear clicks en banners
4. **A/B Testing**: Probar diferentes versiones
5. **Responsive**: Imágenes diferentes para móvil

---

**¡El módulo de banners está listo para usar!** 🚀

Cualquier duda, revisa:
- `MODULO_BANNERS_README.md` - Documentación completa
- `SETUP_BANNERS.md` - Guía rápida
