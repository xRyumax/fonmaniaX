export type Mascot = 'max' | 'nia' | 'fon'

export type Answer = {
  value: string
  weight: number // 0-100, where 100 is strict filter
  label: string
  isCheckbox?: boolean // Para preguntas de selección múltiple
}

export type Question = {
  id: string
  mascot: Mascot
  category: string
  text: string
  options: Answer[]
  skipOption: Answer
}

export const mascotInfo = {
  max: {
    name: 'Max',
    emoji: '🐶',
    tone: 'Buena Onda',
    color: 'from-orange-400 to-yellow-500',
    categories: ['presupuesto', 'bateria', 'os', 'facilidad'],
    video: '/max.mp4'
  },
  nia: {
    name: 'Nia',
    emoji: '🐱',
    tone: 'Kawaii/Trendy',
    color: 'from-pink-400 to-purple-500',
    categories: ['diseño', 'colores', 'tamaño', 'camara_selfie'],
    video: '/nia.mp4'
  },
  fon: {
    name: 'Fon',
    emoji: '🦊',
    tone: 'Erudito',
    color: 'from-blue-400 to-indigo-600',
    categories: ['rendimiento', 'conectividad', 'almacenamiento', 'camara_specs'],
    video: '/fon.mp4'
  }
}

export const questions: Question[] = [
  // Pregunta 1: Ocupación (Max)
  {
    id: 'ocupacion',
    mascot: 'max',
    category: 'ocupacion',
    text: '¡Hola! Max quiere conocerte mejor. ¿Cuál es tu ocupación principal?',
    options: [
      { value: 'estudiante', weight: 70, label: '🎓 Estudiante' },
      { value: 'profesional', weight: 75, label: '💼 Profesional / Oficina' },
      { value: 'creador', weight: 80, label: '🎨 Creador de Contenido' },
      { value: 'empresario', weight: 85, label: '🚀 Empresario / Emprendedor' },
      { value: 'gamer', weight: 90, label: '🎮 Gamer' },
      { value: 'otro', weight: 50, label: '👤 Otro' }
    ],
    skipOption: { value: 'no_especificar', weight: 0, label: 'Prefiero no especificar' }
  },

  // Pregunta 2: Apps que usa (Nia - Checkbox múltiple)
  {
    id: 'apps_uso',
    mascot: 'nia',
    category: 'apps',
    text: '¡Nia está emocionada! ¿Qué apps usas más? (Puedes seleccionar varias)',
    options: [
      { value: 'redes_sociales', weight: 60, label: '📱 Redes Sociales (Instagram, TikTok, Facebook)', isCheckbox: true },
      { value: 'streaming', weight: 65, label: '🎬 Streaming (Netflix, YouTube, Spotify)', isCheckbox: true },
      { value: 'juegos', weight: 85, label: '🎮 Juegos', isCheckbox: true },
      { value: 'fotografia', weight: 75, label: '📸 Fotografía y Edición', isCheckbox: true },
      { value: 'trabajo', weight: 70, label: '💼 Apps de Trabajo (Office, Email, Zoom)', isCheckbox: true },
      { value: 'mensajeria', weight: 50, label: '💬 Mensajería (WhatsApp, Telegram)', isCheckbox: true },
      { value: 'navegacion', weight: 55, label: '🗺️ Mapas y Navegación', isCheckbox: true },
      { value: 'compras', weight: 60, label: '🛒 Compras Online', isCheckbox: true }
    ],
    skipOption: { value: 'uso_basico', weight: 0, label: 'Solo uso básico (llamadas y mensajes)' }
  },

  // Pregunta 3: Presupuesto (Max - Filtro Estricto)
  {
    id: 'presupuesto',
    mascot: 'max',
    category: 'presupuesto',
    text: 'Max te ayuda a cuidar tu bolsillo. ¿Cuánto estás dispuesto a invertir?',
    options: [
      { value: '0-800', weight: 100, label: '💰 Hasta S/. 800 (Económico)' },
      { value: '800-1500', weight: 100, label: '💵 S/. 800 - S/. 1,500 (Gama Media)' },
      { value: '1500-2500', weight: 100, label: '💳 S/. 1,500 - S/. 2,500 (Gama Alta)' },
      { value: '2500+', weight: 100, label: '💎 Más de S/. 2,500 (Premium)' }
    ],
    skipOption: { value: 'flexible', weight: 0, label: 'Soy flexible con el presupuesto' }
  },

  // Pregunta 4: Uso Principal (Fon)
  {
    id: 'uso_principal',
    mascot: 'fon',
    category: 'uso',
    text: 'Fon analiza tus necesidades. ¿Para qué usarás más tu celular?',
    options: [
      { value: 'gaming', weight: 90, label: '🎮 Gaming (necesito alto rendimiento)' },
      { value: 'fotografia', weight: 85, label: '📸 Fotografía y Video (cámara profesional)' },
      { value: 'trabajo', weight: 75, label: '💼 Trabajo y Productividad' },
      { value: 'multimedia', weight: 70, label: '🎬 Ver series, películas y videos' },
      { value: 'redes_sociales', weight: 65, label: '📱 Redes Sociales y Comunicación' },
      { value: 'basico', weight: 50, label: '📞 Uso básico (llamadas, mensajes, navegación)' }
    ],
    skipOption: { value: 'variado', weight: 0, label: 'Uso variado de todo un poco' }
  },

  // Pregunta 5: Prioridad Principal (Fon)
  {
    id: 'prioridad',
    mascot: 'fon',
    category: 'prioridad',
    text: 'Última pregunta. ¿Qué característica es MÁS importante para ti?',
    options: [
      { value: 'bateria', weight: 85, label: '🔋 Batería de larga duración' },
      { value: 'camara', weight: 85, label: '📷 Excelente cámara' },
      { value: 'rendimiento', weight: 85, label: '⚡ Alto rendimiento y velocidad' },
      { value: 'pantalla', weight: 80, label: '📺 Pantalla grande y de calidad' },
      { value: 'almacenamiento', weight: 75, label: '💾 Mucho espacio de almacenamiento' },
      { value: 'diseno', weight: 70, label: '✨ Diseño elegante y moderno' },
      { value: 'marca', weight: 65, label: '🏆 Marca reconocida' }
    ],
    skipOption: { value: 'equilibrado', weight: 0, label: 'Busco un equilibrio de todo' }
  }
]
