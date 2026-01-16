# Configuración del Chatbot con Ollama + Prisma

Este documento describe cómo configurar el chatbot integrado con Ollama y el catálogo de productos de Prisma.

## 1. Requisitos previos

- Node.js y npm instalados
- PostgreSQL corriendo (o tu base de datos configurada en `DATABASE_URL`)
- Ollama instalado en Windows

## 2. Instalar Ollama

### Opción A: Instalador oficial
1. Descargar desde: https://ollama.com/download/windows
2. Ejecutar el instalador
3. Ollama se instalará y quedará disponible en el PATH

### Opción B: WinGet (si está disponible)
```powershell
winget install Ollama.Ollama
```

## 3. Iniciar Ollama y descargar modelo

Abre una terminal PowerShell:

```powershell
# Iniciar servidor Ollama (mantener abierto)
ollama serve

# En otra terminal, descargar el modelo (recomendado: llama3.1:8b)
ollama pull llama3.1:8b

# Opcional: probar el modelo
ollama run llama3.1:8b "Hola, ¿cómo estás?"
```

## 4. Configurar variables de entorno

Crea o edita el archivo `.env.local` en la raíz del proyecto:

```bash
# Database (ya debería estar configurado)
DATABASE_URL="postgresql://user:password@localhost:5432/fonmania"

# JWT Secret
JWT_SECRET="tu_secreto_jwt_aqui"

# Ollama (para chatbot)
OLLAMA_BASE_URL="http://localhost:11434"
OLLAMA_MODEL="llama3.1:8b"
```

## 5. Generar cliente Prisma y aplicar migraciones

**IMPORTANTE**: Cierra el dev server (`npm run dev`) antes de ejecutar estos comandos.

Si el comando `prisma generate` falla con error EPERM (archivo bloqueado):

```powershell
# 1. Cerrar dev server (Ctrl+C en la terminal donde corre)

# 2. Eliminar cliente bloqueado
Remove-Item -Recurse -Force .\node_modules\.prisma\client

# 3. Generar cliente
npx prisma generate

# 4. Aplicar migración (crea tablas Categoria, Marca y campos nuevos en Producto)
npx prisma migrate dev --name add_categoria_marca_meta
```

## 6. Importar productos desde producto.sql (opcional)

Si deseas importar los datos del dump MySQL a Postgres:

```powershell
npm run import:productos
```

Este script:
- Lee `producto.sql`
- Mapea productos, categorías y marcas
- Crea registros en Prisma
- Mapea `stock` a `Inventario` en "Tienda Central"

## 7. Iniciar el servidor de desarrollo

```powershell
npm run dev
```

El servidor iniciará en `http://localhost:3000`

## 8. Probar el chatbot

1. Abre cualquier página del sitio
2. Haz clic en el botón flotante verde (abajo a la derecha)
3. Cambia a la pestaña "Chatbot" (ícono de robot)
4. Envía una consulta, por ejemplo:
   - "Busco un Samsung por debajo de 1500"
   - "Xiaomi con 256GB"
   - "Celular con buena cámara"
   - "Qué me recomiendas para gaming"

### Comportamiento esperado

- **Con Ollama activo**: El bot consultará el catálogo de Prisma, encontrará productos relevantes y usará Ollama para generar una respuesta natural con recomendaciones específicas y links a `/product/[id]`.

- **Sin Ollama**: El bot usará respuestas predefinidas locales (precios, horarios, financiamiento, etc.).

## 9. Verificar integración

### Probar endpoint directamente

```powershell
curl -X POST http://localhost:3000/api/chat `
  -H "Content-Type: application/json" `
  -d '{\"messages\":[{\"role\":\"user\",\"content\":\"Busco un Samsung barato\"}]}'
```

Deberías recibir:
```json
{
  "reply": "Te recomiendo el Samsung A26 5G (S/. 1039.00) con 6GB RAM y 128GB...",
  "context": [
    "- Samsung A26 5G (S/. 1039.00) — Samsung | 6GB | 128GB | ... — Link: /product/prod-10"
  ]
}
```

### Verificar logs

En la terminal del dev server verás:
- Consultas SQL de Prisma (si `DATABASE_URL` tiene `?log=query`)
- Requests a Ollama en `http://localhost:11434/api/chat`
- Errores si Ollama no responde (fallback automático)

## 10. Personalización

### Cambiar modelo de Ollama

Edita `.env.local`:
```bash
OLLAMA_MODEL="mistral:7b"  # o cualquier modelo disponible
```

Descarga el modelo:
```powershell
ollama pull mistral:7b
```

### Ajustar respuestas del bot

Edita `src/app/api/chat/route.ts`:
- Línea 88-91: Mensaje `system` que guía al modelo
- Línea 25: Lista de marcas reconocidas
- Línea 37: Stopwords para extracción de keywords
- Línea 54-67: Query de Prisma (filtros, ordenamiento, campos)

### Añadir más contexto

Puedes incluir más datos en el contexto:
- Stock por tienda (`Inventario`)
- Metadatos del producto (`meta` JSON)
- Categorías y marcas relacionadas
- Precios anteriores, ofertas, etc.

## 11. Troubleshooting

### Error: "Ollama error: 502"
- Verifica que `ollama serve` esté corriendo
- Confirma que `OLLAMA_BASE_URL` apunta a `http://localhost:11434`
- Prueba manualmente: `curl http://localhost:11434/api/tags`

### Error: "EPERM: operation not permitted"
- Cierra el dev server
- Elimina `node_modules\.prisma\client`
- Vuelve a ejecutar `npx prisma generate`

### Error: "PrismaClient is unable to run in the browser"
- Asegúrate de que `/api/chat/route.ts` es un Server Component (no tiene `"use client"`)
- Verifica que `PrismaClient` solo se use en API routes o Server Components

### El bot no encuentra productos
- Verifica que existan productos con `tipo: 'CELULAR'` en la DB
- Ejecuta en Prisma Studio: `npx prisma studio` y revisa la tabla `Producto`
- Prueba consultas SQL directamente en tu DB

### Respuestas en inglés
- Asegúrate de que el mensaje `system` especifica "Responde en español"
- Algunos modelos pequeños pueden mezclar idiomas; prueba con `llama3.1:8b` o superior

## 12. Próximos pasos

- **Streaming**: Habilitar respuestas en tiempo real desde Ollama
- **Memoria de conversación**: Guardar historial en DB para contexto persistente
- **Embeddings**: Usar búsqueda semántica con vectores para mejor matching
- **Fine-tuning**: Entrenar modelo específico con datos de Fonmania
- **Analytics**: Registrar consultas y métricas de satisfacción

## Recursos

- Ollama: https://ollama.com
- Prisma: https://www.prisma.io/docs
- Next.js API Routes: https://nextjs.org/docs/app/building-your-application/routing/route-handlers
- Modelos disponibles: https://ollama.com/library

---

**¡Listo!** El chatbot ahora puede recomendar productos reales del catálogo usando IA conversacional.
