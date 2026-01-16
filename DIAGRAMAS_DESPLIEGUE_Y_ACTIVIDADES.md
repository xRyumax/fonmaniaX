# Diagramas de Despliegue y Actividades

## Diagrama de Despliegue

```mermaid
flowchart LR
  %% Cliente
  subgraph CLIENTE["Cliente"]
    B[Navegador Web<br/>Desktop/Mobile]
  end

  %% Hosting / Frontend-Backend Next.js
  subgraph NEXT["Hosting Next.js (App Router)<br/>Dev: http://localhost:3000"]
    PAGES[UI Pages<br/>(Home, Catálogo, Michiofertas,<br/>Tu Celular Deseado, Cuotas)]
    API1[/API: GET /api/productos/]
    API2[/API: POST /api/akinator/recommend/]
    API3[/API: POST /api/chat/]
    CTX[CartContext / Estado UI]
  end

  %% Datos
  subgraph DATOS["Capa de Datos"]
    PRISMA[Prisma Client]
    DB[(PostgreSQL<br/>Producto, Marca, Categoria,<br/>Inventario, meta JSON)]
  end

  %% IA (Ollama)
  subgraph IA["IA - Recomendador (Ollama)"]
    OLLAMA[Ollama Server<br/>(OLLAMA_BASE_URL)]
    MODEL[Modelo: llama3.1:8b]
  end

  %% Integraciones (estáticas/dinámicas)
  subgraph EXT["Integraciones"]
    IMAGES[Hosts de Imágenes Remotas<br/>via.placeholder.com, claroperupoc...]
  end

  %% Relaciones
  B -->|HTTP/HTTPS| PAGES
  PAGES --> API1
  PAGES --> API2
  PAGES --> API3
  PAGES --> IMAGES

  API1 -->|Consulta catálogo| PRISMA
  API2 -->|Obtiene celulares + stock| PRISMA
  PRISMA -->|SQL| DB

  API2 -->|Contexto + Prompt JSON| OLLAMA
  OLLAMA --> MODEL

  %% UI estado
  PAGES --> CTX
```

## Diagrama de Actividades: Tu Celular Deseado (Akinator + Ollama)

```mermaid
flowchart TD
  A([Inicio]) --> B[Usuario responde preguntas\n(Akinator UI)]
  B --> C{¿Completó todas las\npreguntas?}
  C -- No --> B
  C -- Sí --> D[POST /api/akinator/recommend\nbody: { answers, topK }]

  D --> E[API construye contexto:\nPrisma obtiene celulares (tipo=CELULAR, con stock)]
  E --> F[Genera lista compacta (id, nombre, precio, attrs)]
  F --> G[Llama a Ollama (modelo)\ncon instrucciones de salida JSON]

  G --> H{¿Respuesta JSON válida?}
  H -- Sí --> I[Parsea recomendaciones\n{id, score, reasons[]}]
  I --> J[Mapea IDs -> productos reales]
  J --> K[Render ResultsPage\n(match%, razones, CTA)]

  H -- No/Error --> L[Fallback local\nmatchingEngine.ts]
  L --> K

  K --> M{CTA del usuario}
  M -- Añadir al carrito --> N[CartContext: addToCart()]
  M -- Ver detalles --> O[/product/[id]/]
  N --> P([Fin])
  O --> P([Fin])
```
