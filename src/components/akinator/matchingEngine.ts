import type { UserAnswers } from './AkinatorFlow'
import type { Answer } from './questions'

type ProductScore = {
  product: any
  score: number
  matchPercentage: number
  matchedCriteria: string[]
}

export async function calculateMatches(answers: UserAnswers): Promise<ProductScore[]> {
  try {
    // Fetch products from API
    const response = await fetch('/api/productos?tipo=CELULAR')
    if (!response.ok) throw new Error('Failed to fetch products')
    
    const products = await response.json()
    
    // Score each product
    const scoredProducts: ProductScore[] = products.map((product: any) => {
      let score = 0
      let maxPossibleScore = 0
      const matchedCriteria: string[] = []

      // 1. Ocupación (peso 70-90)
      const ocupacion = answers['ocupacion']
      if (ocupacion && !Array.isArray(ocupacion) && ocupacion.weight > 0) {
        maxPossibleScore += ocupacion.weight
        // Gamers necesitan alto rendimiento
        if (ocupacion.value === 'gamer') {
          const ram = parseInt(product.ram || '0')
          if (ram >= 8) {
            score += ocupacion.weight
            matchedCriteria.push('Ideal para Gaming')
          }
        }
        // Creadores necesitan buena cámara
        else if (ocupacion.value === 'creador') {
          const camaraMP = parseInt(product.camara?.match(/\d+/)?.[0] || '0')
          if (camaraMP >= 48) {
            score += ocupacion.weight
            matchedCriteria.push('Excelente para Contenido')
          }
        }
        // Profesionales necesitan batería y productividad
        else if (ocupacion.value === 'profesional' || ocupacion.value === 'empresario') {
          const bateria = parseInt(product.bateria || '0')
          if (bateria >= 4000) {
            score += ocupacion.weight
            matchedCriteria.push('Ideal para Trabajo')
          }
        }
        // Estudiantes buscan equilibrio precio/rendimiento
        else if (ocupacion.value === 'estudiante') {
          const precio = Number(product.precio)
          if (precio <= 1500) {
            score += ocupacion.weight * 0.8
            matchedCriteria.push('Excelente relación calidad-precio')
          }
        }
        else {
          score += ocupacion.weight * 0.5
        }
      }

      // 2. Apps que usa (peso variable, checkboxes múltiples)
      const appsUso = answers['apps_uso']
      if (appsUso) {
        const apps = Array.isArray(appsUso) ? appsUso : [appsUso]
        apps.forEach((app: Answer) => {
          if (app.weight > 0) {
            maxPossibleScore += app.weight
            
            // Juegos -> necesita RAM y procesador
            if (app.value === 'juegos') {
              const ram = parseInt(product.ram || '0')
              if (ram >= 6) {
                score += app.weight
                matchedCriteria.push('Potente para Juegos')
              }
            }
            // Fotografía -> necesita buena cámara
            else if (app.value === 'fotografia') {
              const camaraMP = parseInt(product.camara?.match(/\d+/)?.[0] || '0')
              if (camaraMP >= 48) {
                score += app.weight
                matchedCriteria.push('Cámara Profesional')
              }
            }
            // Streaming -> necesita pantalla grande y batería
            else if (app.value === 'streaming') {
              const bateria = parseInt(product.bateria || '0')
              if (bateria >= 4500) {
                score += app.weight * 0.8
                matchedCriteria.push('Gran batería para streaming')
              }
            }
            // Trabajo -> necesita almacenamiento y batería
            else if (app.value === 'trabajo') {
              const storage = parseInt(product.almacenamiento || '0')
              if (storage >= 128) {
                score += app.weight * 0.7
                matchedCriteria.push('Espacio para apps de trabajo')
              }
            }
            // Redes sociales -> cámara frontal y rendimiento medio
            else if (app.value === 'redes_sociales') {
              score += app.weight * 0.6
              matchedCriteria.push('Perfecto para redes sociales')
            }
            // Otras apps
            else {
              score += app.weight * 0.5
            }
          }
        })
      }

      // 3. Presupuesto (Filtro Flexible - peso 100)
      const presupuesto = answers['presupuesto']
      if (presupuesto && !Array.isArray(presupuesto) && presupuesto.weight > 0) {
        maxPossibleScore += 100
        const precio = Number(product.precio)
        const [min, max] = presupuesto.value === '2500+' 
          ? [2500, Infinity]
          : presupuesto.value.split('-').map(Number)
        
        if (precio >= min && precio <= max) {
          score += 100
          matchedCriteria.push(`Precio: S/. ${precio.toFixed(0)}`)
        } else if (precio >= min - 500 && precio <= max + 500) {
          score += 80
          matchedCriteria.push(`Precio: S/. ${precio.toFixed(0)} (dentro del rango flexible)`)
        }
      }

      // 4. Uso Principal (peso 90)
      const usoPrincipal = answers['uso_principal']
      if (usoPrincipal && !Array.isArray(usoPrincipal) && usoPrincipal.weight > 0) {
        maxPossibleScore += usoPrincipal.weight
        
        if (usoPrincipal.value === 'gaming') {
          const ram = parseInt(product.ram || '0')
          if (ram >= 8) {
            score += usoPrincipal.weight
            matchedCriteria.push('Alto rendimiento para gaming')
          } else if (ram >= 6) {
            score += usoPrincipal.weight * 0.7
          }
        }
        else if (usoPrincipal.value === 'fotografia') {
          const camaraMP = parseInt(product.camara?.match(/\d+/)?.[0] || '0')
          if (camaraMP >= 48) {
            score += usoPrincipal.weight
            matchedCriteria.push('Cámara profesional')
          } else if (camaraMP >= 24) {
            score += usoPrincipal.weight * 0.7
          }
        }
        else if (usoPrincipal.value === 'trabajo') {
          const bateria = parseInt(product.bateria || '0')
          const storage = parseInt(product.almacenamiento || '0')
          if (bateria >= 4500 && storage >= 128) {
            score += usoPrincipal.weight
            matchedCriteria.push('Ideal para productividad')
          }
        }
        else if (usoPrincipal.value === 'multimedia') {
          const bateria = parseInt(product.bateria || '0')
          if (bateria >= 4500) {
            score += usoPrincipal.weight * 0.8
            matchedCriteria.push('Gran batería para multimedia')
          }
        }
        else {
          score += usoPrincipal.weight * 0.6
        }
      }

      // 5. Prioridad Principal (peso 85)
      const prioridad = answers['prioridad']
      if (prioridad && !Array.isArray(prioridad) && prioridad.weight > 0) {
        maxPossibleScore += prioridad.weight
        
        if (prioridad.value === 'bateria') {
          const bateria = parseInt(product.bateria || '0')
          if (bateria >= 5000) {
            score += prioridad.weight
            matchedCriteria.push(`Batería: ${bateria}mAh`)
          } else if (bateria >= 4000) {
            score += prioridad.weight * 0.7
            matchedCriteria.push(`Batería: ${bateria}mAh`)
          }
        }
        else if (prioridad.value === 'camara') {
          const camaraMP = parseInt(product.camara?.match(/\d+/)?.[0] || '0')
          if (camaraMP >= 48) {
            score += prioridad.weight
            matchedCriteria.push(`Cámara: ${camaraMP}MP`)
          } else if (camaraMP >= 24) {
            score += prioridad.weight * 0.7
          }
        }
        else if (prioridad.value === 'rendimiento') {
          const ram = parseInt(product.ram || '0')
          if (ram >= 8) {
            score += prioridad.weight
            matchedCriteria.push(`RAM: ${ram}GB`)
          } else if (ram >= 6) {
            score += prioridad.weight * 0.7
          }
        }
        else if (prioridad.value === 'almacenamiento') {
          const storage = parseInt(product.almacenamiento || '0')
          if (storage >= 256) {
            score += prioridad.weight
            matchedCriteria.push(`Almacenamiento: ${storage}GB`)
          } else if (storage >= 128) {
            score += prioridad.weight * 0.7
          }
        }
        else if (prioridad.value === 'marca') {
          const marcasPopulares = ['samsung', 'apple', 'xiaomi', 'huawei', 'motorola']
          if (marcasPopulares.includes(product.marca?.toLowerCase())) {
            score += prioridad.weight * 0.8
            matchedCriteria.push(`Marca: ${product.marca}`)
          }
        }
        else {
          score += prioridad.weight * 0.5
        }
      }

      // Calculate match percentage
      const matchPercentage = maxPossibleScore > 0 ? (score / maxPossibleScore) * 100 : 0

      return {
        product,
        score,
        matchPercentage: Math.round(matchPercentage),
        matchedCriteria
      }
    })

    // Sort by score descending
    const sortedProducts = scoredProducts.sort((a, b) => b.score - a.score)
    
    // Intentar con umbral de 30% primero
    let results = sortedProducts.filter(p => p.matchPercentage >= 30)
    
    // Si no hay resultados con 30%, mostrar los mejores 5 aunque tengan menos match
    if (results.length === 0) {
      results = sortedProducts.slice(0, 5)
    }
    
    // Limitar a top 10
    return results.slice(0, 10)
  } catch (error) {
    console.error('Error in calculateMatches:', error)
    return []
  }
}
