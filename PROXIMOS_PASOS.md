# ✅ Completado - Próximos Pasos

## Estado Actual

### ✅ Base de Datos
- ✅ Cliente Prisma generado correctamente
- ✅ Migración `add_categoria_marca_meta` aplicada
- ✅ Tablas creadas: `Categoria`, `Marca`
- ✅ Campos añadidos a `Producto`: `slug`, `categoriaId`, `marcaId`, `meta`
- ✅ Seed ejecutado con datos de ejemplo

### ✅ Código Implementado
- ✅ API Route `/api/chat` con integración Ollama + Prisma
- ✅ Widget `WhatsAppFloat` con tabs WhatsApp/Chatbot
- ✅ Script importador `scripts/import-productos-from-sql.js`
- ✅ Script helper `scripts/fix-prisma-client.ps1`
- ✅ Documentación completa en `SETUP_OLLAMA_CHATBOT.md`

## 🚀 Siguiente: Configurar Ollama

Para activar el chatbot con IA, necesitas instalar y configurar Ollama:

### 1. Instalar Ollama

**Opción A: Instalador oficial (recomendado)**
```
1. Ir a: https://ollama.com/download/windows
2. Descargar e instalar
3. Ollama quedará disponible en el PATH
```

**Opción B: WinGet**
```powershell
winget install Ollama.Ollama
```

### 2. Iniciar Ollama y descargar modelo

Abre PowerShell y ejecuta:

```powershell
# Terminal 1: Iniciar servidor (mantener abierto)
ollama serve

# Terminal 2: Descargar modelo recomendado
ollama pull llama3.1:8b

# Probar que funciona
ollama run llama3.1:8b "Hola, recomiéndame un celular Samsung"
```

### 3. Configurar variables de entorno

Edita o crea `.env.local` en la raíz del proyecto:

```bash
# Database (ya configurado)
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/fonmania"

# JWT Secret
JWT_SECRET="tu_secreto_jwt_aqui"

# Ollama (NUEVO - para chatbot)
OLLAMA_BASE_URL="http://localhost:11434"
OLLAMA_MODEL="llama3.1:8b"
```

### 4. Reiniciar el servidor de desarrollo

```powershell
# Si está corriendo, detenerlo (Ctrl+C)
# Luego iniciar de nuevo para cargar las variables
npm run dev
```

## 🧪 Probar el Chatbot

### Opción 1: Interfaz Web

1. Abre `http://localhost:3000`
2. Clic en el botón flotante verde (abajo derecha)
3. Cambia a la pestaña "Chatbot" (ícono robot morado)
4. Envía consultas como:
   - "Busco un Samsung por debajo de 1500"
   - "Xiaomi con 256GB de almacenamiento"
   - "Celular con buena cámara para fotos"
   - "Qué me recomiendas para gaming"

### Opción 2: Endpoint directo

```powershell
curl -X POST http://localhost:3000/api/chat `
  -H "Content-Type: application/json" `
  -d '{\"messages\":[{\"role\":\"user\",\"content\":\"Busco un Samsung barato\"}]}'
```

**Respuesta esperada:**
```json
{
  "reply": "Te recomiendo el Samsung Galaxy A55 (S/. 1200.00)...",
  "context": [
    "- Samsung Galaxy A55 (S/. 1200.00) — Samsung — Link: /product/..."
  ]
}
```

## 📊 (Opcional) Importar Productos desde producto.sql

Si deseas importar los productos del dump MySQL:

```powershell
npm run import:productos
```

Este script:
- Lee `producto.sql`
- Mapea productos, categorías y marcas
- Crea registros en Prisma
- Mapea `stock` a `Inventario` en "Tienda Central"

## 🔍 Verificar que todo funciona

### 1. Verificar Ollama
```powershell
# Debe responder con lista de modelos
curl http://localhost:11434/api/tags
```

### 2. Verificar Base de Datos
```powershell
# Abrir Prisma Studio
npx prisma studio

# Verificar que existen:
# - Productos con tipo CELULAR
# - Tablas Categoria y Marca (pueden estar vacías)
```

### 3. Verificar API
```powershell
# Debe listar productos
curl http://localhost:3000/api/productos?tipo=CELULAR
```

## 🎯 Comportamiento del Chatbot

### Con Ollama activo ✅
- Consulta Prisma por productos relevantes
- Envía contexto a Ollama
- Responde con recomendaciones naturales
- Incluye links a `/product/[id]`

### Sin Ollama ⚠️
- Fallback automático a respuestas predefinidas:
  - Precios → sugiere `/selector-celulares`
  - Horarios → "Lun-Sáb 9:00-18:00"
  - Pagos → sugiere `/financiamiento`
  - Garantía, sucursales, etc.

## 🛠️ Troubleshooting

### "Ollama error: 502"
```powershell
# Verificar que ollama serve está corriendo
Get-Process ollama

# Si no está, iniciarlo
ollama serve
```

### "No se encontraron productos"
```powershell
# Verificar que hay productos CELULAR en DB
npx prisma studio
# O ejecutar seed de nuevo
npm run seed
```

### El bot responde en inglés
- Algunos modelos pequeños mezclan idiomas
- Prueba con `llama3.1:8b` o superior
- El mensaje system ya especifica "Responde en español"

## 📚 Recursos

- **Guía completa**: `SETUP_OLLAMA_CHATBOT.md`
- **Ollama**: https://ollama.com
- **Modelos disponibles**: https://ollama.com/library
- **Prisma Docs**: https://www.prisma.io/docs

## 🎉 ¡Listo!

Una vez completados estos pasos, tendrás un chatbot funcional que:
- ✅ Consulta productos reales del catálogo
- ✅ Usa IA conversacional (Ollama)
- ✅ Responde en español
- ✅ Incluye links directos a productos
- ✅ Tiene fallback automático si Ollama no responde

---

**Siguiente paso inmediato**: Instalar Ollama y ejecutar `ollama serve`
