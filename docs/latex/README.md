# Documentación LaTeX - Fonmania

Esta carpeta contiene la documentación completa del proyecto Fonmania en formato LaTeX.

## 📁 Estructura de Archivos

```
docs/latex/
├── main.tex              # Documento principal (incluye todos los capítulos)
├── capitulo1.tex         # Introducción (crear según tu contenido)
├── capitulo2.tex         # Marco Teórico (crear según tu contenido)
├── capitulo3.tex         # Análisis y Diseño (crear según tu contenido)
├── capitulo4.tex         # Implementación (crear según tu contenido)
├── capitulo5.tex         # Arquitectura del Sistema (crear según tu contenido)
├── capitulo6.tex         # Módulos Principales (crear según tu contenido)
├── capitulo7.tex         # Pruebas y Validación ✅
├── capitulo8.tex         # Conclusiones y Recomendaciones ✅
└── README.md             # Este archivo
```

## 🎯 Capítulos Entregados

### Capítulo 7: Pruebas y Validación
**Contenido:**
- Estrategia de pruebas (unitarias, integración, sistema, aceptación, rendimiento)
- Herramientas utilizadas (Jest, Playwright, Postman, Lighthouse)
- Pruebas funcionales de todos los módulos:
  - Catálogo (4 casos de prueba)
  - Checkout (4 casos de prueba)
  - Chatbot WhatsApp (5 casos de prueba)
  - Panel Admin (3 casos de prueba)
- Pruebas de integración (DB, Twilio, TikTok)
- Métricas de rendimiento (Lighthouse: 92/100)
- Pruebas de seguridad
- Pruebas de usabilidad (4.7/5 satisfacción)
- Compatibilidad de navegadores y dispositivos
- Gestión de defectos (27 encontrados, 24 resueltos)

### Capítulo 8: Conclusiones y Recomendaciones
**Contenido:**
- Cumplimiento de objetivos (100% alcanzado)
- Logros técnicos, funcionales y de negocio
- Análisis de resultados y métricas de éxito
- Ventajas sobre competencia
- Impacto tecnológico, social y económico
- Limitaciones del sistema
- Recomendaciones técnicas (corto, mediano y largo plazo)
- Recomendaciones de negocio y seguridad
- Trabajo futuro y líneas de investigación
- Reflexiones finales y aprendizajes
- Contribución al conocimiento
- Conclusión general

## 🚀 Cómo Compilar

### Opción 1: Overleaf (Recomendado)
1. Ve a [Overleaf](https://www.overleaf.com)
2. Crea un nuevo proyecto
3. Sube todos los archivos `.tex`
4. Compila automáticamente

### Opción 2: LaTeX Local (Windows)
1. Instala [MiKTeX](https://miktex.org/download) o [TeX Live](https://www.tug.org/texlive/)
2. Instala un editor como [TeXstudio](https://www.texstudio.org/)
3. Abre `main.tex`
4. Compila con `pdflatex` (F5 en TeXstudio)

```bash
# Compilación manual desde terminal
pdflatex main.tex
pdflatex main.tex  # Segunda vez para referencias
```

### Opción 3: LaTeX Local (Linux/Mac)
```bash
# Instalar TeX Live
sudo apt-get install texlive-full  # Ubuntu/Debian
brew install --cask mactex          # macOS

# Compilar
cd docs/latex
pdflatex main.tex
pdflatex main.tex
```

### Opción 4: Docker
```bash
# Usar imagen de LaTeX
docker run --rm -v $(pwd):/data -w /data texlive/texlive pdflatex main.tex
```

## 📝 Personalización

### Información del Autor
Edita en `main.tex`:
```latex
\author{Tu Nombre Completo}
\date{\today}
```

### Logo de la Universidad
1. Agrega tu logo como `logo_unsa.png` en la carpeta
2. Descomenta la línea en `main.tex`:
```latex
\includegraphics[width=0.2\textwidth]{logo_unsa.png}\par
```

### Capítulos Faltantes
Debes crear los capítulos 1-6 según tu contenido:
- `capitulo1.tex` - Introducción
- `capitulo2.tex` - Marco Teórico
- `capitulo3.tex` - Análisis y Diseño
- `capitulo4.tex` - Implementación
- `capitulo5.tex` - Arquitectura del Sistema
- `capitulo6.tex` - Módulos Principales

**Estructura sugerida para cada capítulo:**
```latex
\chapter{Título del Capítulo}

\section{Introducción}
Contenido...

\section{Sección Principal}
\subsection{Subsección}
Contenido...

\section{Conclusiones del Capítulo}
Resumen...
```

## 📊 Elementos Incluidos

### Tablas
```latex
\begin{table}[h]
\centering
\begin{tabular}{|l|c|c|}
\hline
\textbf{Columna 1} & \textbf{Columna 2} & \textbf{Columna 3} \\
\hline
Dato 1 & Dato 2 & Dato 3 \\
\hline
\end{tabular}
\caption{Descripción de la tabla}
\label{tab:etiqueta}
\end{table}
```

### Figuras
```latex
\begin{figure}[h]
\centering
\includegraphics[width=0.8\textwidth]{imagen.png}
\caption{Descripción de la imagen}
\label{fig:etiqueta}
\end{figure}
```

### Código
```latex
\begin{lstlisting}[language=JavaScript, caption=Descripción del código]
const ejemplo = () => {
  console.log("Hola mundo");
};
\end{lstlisting}
```

### Referencias Cruzadas
```latex
Como se muestra en la Tabla~\ref{tab:etiqueta}...
Ver Figura~\ref{fig:etiqueta} para más detalles...
```

## 🎨 Colores Disponibles

El documento incluye colores predefinidos:
```latex
\textcolor{green}{Texto en verde}
\textcolor{red}{Texto en rojo}
\textcolor{blue}{Texto en azul}
```

## 📚 Bibliografía

Agrega referencias en `main.tex`:
```latex
\bibitem{etiqueta}
Autor. (Año). \textit{Título}. Editorial.
\url{https://ejemplo.com}
```

Cita en el texto:
```latex
Según \cite{etiqueta}...
```

## ✅ Checklist de Compilación

- [ ] Todos los archivos `.tex` están en la carpeta
- [ ] Las imágenes referenciadas existen
- [ ] Los capítulos están incluidos en `main.tex`
- [ ] La información del autor está actualizada
- [ ] La bibliografía está completa
- [ ] Compilar 2 veces para actualizar referencias
- [ ] Revisar índices y tabla de contenidos
- [ ] Verificar numeración de páginas
- [ ] Revisar ortografía y formato

## 🔧 Solución de Problemas

### Error: "File not found"
- Verifica que todos los archivos `.tex` estén en la misma carpeta
- Verifica rutas de imágenes

### Error: "Undefined control sequence"
- Verifica que todos los paquetes estén instalados
- Ejecuta `pdflatex` dos veces

### Índice no actualizado
- Compila el documento dos veces consecutivas

### Imágenes no aparecen
- Verifica que las imágenes existan en la carpeta
- Usa formatos compatibles: PNG, JPG, PDF

## 📖 Recursos Adicionales

- [Overleaf Documentation](https://www.overleaf.com/learn)
- [LaTeX Wikibook](https://en.wikibooks.org/wiki/LaTeX)
- [CTAN - Comprehensive TeX Archive](https://ctan.org/)
- [LaTeX Templates](https://www.latextemplates.com/)

## 📧 Soporte

Si tienes problemas con la compilación o necesitas ayuda:
1. Revisa los logs de compilación
2. Busca el error específico en Google
3. Consulta la documentación de LaTeX
4. Pregunta en [TeX StackExchange](https://tex.stackexchange.com/)

## 📄 Licencia

Este documento es parte del proyecto Fonmania y está sujeto a las mismas condiciones de uso.

---

**Última actualización**: Noviembre 2025  
**Versión**: 1.0  
**Estado**: Capítulos 7 y 8 completos ✅
