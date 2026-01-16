# 💜 Tu Celular Deseado - Sistema Akinator Fonmania

## 🎯 Descripción

Sistema interactivo gamificado que guía al usuario a encontrar su celular perfecto mediante un flujo de preguntas personalizadas, presentadas por las tres mascotas de Fonmania: Max, Nia y Fon.

## 🐾 Las Mascotas

### 🐶 Max (Buena Onda)
- **Categorías**: Presupuesto, Batería, Sistema Operativo, Facilidad de Uso
- **Tono**: Relajado, enfocado en la comodidad
- **Animaciones**: Thumbs up, guiño, cara de alivio
- **Ejemplo**: "¡Relájate! Max te ayuda a cuidar la cartera. ¿Cuál es tu límite de precio?"

### 🐱 Nia (Kawaii/Trendy)
- **Categorías**: Diseño, Colores, Tamaño, Cámara Selfie, Accesorios
- **Tono**: Amable, enfocado en la moda y lo visual
- **Animaciones**: Posa para selfie, saca un espejo
- **Ejemplo**: "Nia quiere saber... ¿prefieres un celular súper trendy y compacto?"

### 🦊 Fon (Erudito)
- **Categorías**: Rendimiento (RAM/Procesador), Conectividad (5G), Almacenamiento, Especificaciones de Cámara
- **Tono**: Técnico, preciso, serio
- **Animaciones**: Se pone gafas, muestra gráficos
- **Ejemplo**: "Máxima concentración. Fon necesita optimizar el rendimiento..."

## 📁 Estructura de Archivos

```
src/
├── app/
│   └── tu-celular-deseado/
│       └── page.tsx                 # Página principal con intro
└── components/
    └── akinator/
        ├── AkinatorFlow.tsx         # Controlador principal del flujo
        ├── QuestionCard.tsx         # Tarjeta de pregunta con mascota
        ├── ProgressBar.tsx          # Barra de progreso temática
        ├── ResultsPage.tsx          # Página de resultados
        ├── questions.ts             # Definición de preguntas
        └── matchingEngine.ts        # Motor de puntuación
```

## 🎮 Flujo de Usuario

1. **Pantalla de Intro**
   - Presentación de las 3 mascotas
   - Características del sistema
   - Botón "¡Comenzar Ahora!"

2. **Flujo de Preguntas** (10 preguntas)
   - Pregunta 1-3: Max (Presupuesto, OS, Batería)
   - Pregunta 4-6: Nia (Tamaño, Diseño, Cámara Selfie)
   - Pregunta 7-10: Fon (Rendimiento, Almacenamiento, 5G, Cámara)
   - Transiciones animadas entre mascotas
   - Barra de progreso con íconos

3. **Pantalla de Carga**
   - Animación de análisis
   - "Max, Nia y Fon están buscando tu celular perfecto"

4. **Página de Resultados**
   - Match principal con % de coincidencia
   - Gráfico de validación (criterios cumplidos)
   - Precio y especificaciones
   - CTA: "Ver Oferta Exclusiva y Comprar Ahora"
   - 2-3 alternativas (85-95% match)
   - Opción de reiniciar

## 🧮 Sistema de Puntuación

### Filtros Estrictos (Peso 100)
- **Presupuesto**: Elimina productos fuera del rango
- **Sistema Operativo**: Android vs iOS

### Filtros Ponderados (Peso 40-85)
| Criterio | Peso | Valores |
|----------|------|---------|
| Rendimiento (RAM) | 85 | Gaming (8GB+), Multitarea (6-8GB), Básico (4-6GB) |
| Cámara Principal | 85 | Profesional (48MP+), Buena (12-48MP), Básica (<12MP) |
| Batería | 80 | Muy importante (5000+), Importante (4000-5000), Normal (3000-4000) |
| Almacenamiento | 80 | Mucho (256GB+), Medio (128GB), Básico (64GB) |
| 5G | 75 | Sí/No |
| Cámara Selfie | 75 | Muy importante (32MP+), Importante (16-32MP), Básico (<16MP) |
| Tamaño Pantalla | 70 | Compacto (<6.1"), Medio (6.1-6.5"), Grande (>6.5") |
| Diseño | 60 | Elegante, Colorido, Clásico |

### Cálculo de Match
```typescript
matchPercentage = (score / maxPossibleScore) * 100
```

Solo se muestran productos con ≥50% de coincidencia.

## 🔌 Integración con Base de Datos

El sistema consulta productos en tiempo real desde `/api/productos?tipo=CELULAR` y filtra por:
- Stock disponible
- Especificaciones técnicas (RAM, almacenamiento, batería, cámara)
- Precio
- Sistema operativo
- Conectividad

## 🎨 Características Visuales

### Animaciones
- Mascotas animadas (bounce, rotate)
- Transiciones suaves entre preguntas
- Barra de progreso con íconos
- Celebración en resultados
- Hover effects en botones

### Colores por Mascota
- Max: `from-orange-400 to-yellow-500`
- Nia: `from-pink-400 to-purple-500`
- Fon: `from-blue-400 to-indigo-600`

### Responsive
- Mobile-first design
- Grid adaptativo en resultados
- Botones táctiles optimizados

## 🚀 Cómo Usar

### Acceso
1. Desde el botón "💜 Tu Celular Deseado" en la página de inicio
2. URL directa: `/tu-celular-deseado`

### Personalización

#### Añadir/Modificar Preguntas
Edita `src/components/akinator/questions.ts`:

```typescript
{
  id: 'nueva_pregunta',
  mascot: 'max', // o 'nia', 'fon'
  category: 'categoria',
  text: '¿Tu pregunta aquí?',
  options: [
    { value: 'opcion1', weight: 80, label: 'Opción 1' },
    { value: 'opcion2', weight: 60, label: 'Opción 2' }
  ],
  skipOption: { value: 'skip', weight: 0, label: 'No me importa' }
}
```

#### Ajustar Lógica de Matching
Edita `src/components/akinator/matchingEngine.ts`:

```typescript
// Añadir nuevo criterio
const nuevoCriterio = answers['nueva_pregunta']
if (nuevoCriterio && nuevoCriterio.weight > 0) {
  maxPossibleScore += 80
  if (/* condición */) {
    score += nuevoCriterio.weight
    matchedCriteria.push('Nuevo criterio cumplido')
  }
}
```

## 📊 Métricas y Analytics

Para implementar tracking:

```typescript
// En QuestionCard.tsx
const handleAnswer = (answer: Answer) => {
  // Track respuesta
  analytics.track('akinator_answer', {
    questionId: question.id,
    mascot: question.mascot,
    answer: answer.value
  })
  onAnswer(answer)
}

// En ResultsPage.tsx
useEffect(() => {
  analytics.track('akinator_result', {
    topMatchId: topMatch.product.id,
    matchPercentage: topMatch.matchPercentage,
    alternativesCount: alternativeMatches.length
  })
}, [])
```

## 🐛 Troubleshooting

### No se muestran productos
- Verificar que `/api/productos?tipo=CELULAR` devuelve datos
- Revisar que los productos tienen campos: `precio`, `ram`, `almacenamiento`, `bateria`, `camara`

### Porcentajes de match bajos
- Ajustar pesos en `questions.ts`
- Revisar lógica de matching en `matchingEngine.ts`
- Verificar que los datos de productos están completos

### Animaciones lentas
- Reducir `duration` en motion components
- Simplificar animaciones complejas
- Optimizar imágenes de productos

## 🔮 Mejoras Futuras

- [ ] Integración con Ollama para preguntas dinámicas
- [ ] Guardar historial de búsquedas del usuario
- [ ] Comparador de top 3 matches
- [ ] Compartir resultado en redes sociales
- [ ] A/B testing de preguntas
- [ ] Recomendaciones basadas en compras previas
- [ ] Modo "Experto" con más preguntas técnicas
- [ ] Integración con sistema de reseñas

## 📝 Notas de Desarrollo

- Todos los componentes usan TypeScript para type safety
- Framer Motion para animaciones fluidas
- Integración con CartContext para añadir al carrito
- Responsive design con Tailwind CSS
- Optimización de imágenes con Next.js Image

---

**Desarrollado con 💜 por el equipo de Fonmania**
