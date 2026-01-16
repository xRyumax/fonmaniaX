# 🔧 Troubleshooting: Tu Celular Deseado

## ❌ Problema: Botón "Continuar" no responde

### Síntomas
- El botón muestra "Continuar (3 seleccionadas)"
- El botón está visible y no está deshabilitado
- Al hacer click, no pasa nada

### Causa
Conflicto de eventos entre el `onClick` del contenedor padre (motion.div) y el `onClick` del botón.

### Solución Aplicada ✅

**Archivo**: `src/components/akinator/QuestionCard.tsx`

1. **Agregado `useEffect` para resetear estado**:
```tsx
useEffect(() => {
  setSelectedCheckboxes([])
}, [question.id])
```

2. **Mejorado el botón con `stopPropagation`**:
```tsx
<Button
  type="button"
  onClick={(e) => {
    e.preventDefault()
    e.stopPropagation()
    console.log('Botón clicked, selecciones:', selectedCheckboxes)
    handleCheckboxSubmit()
  }}
  disabled={selectedCheckboxes.length === 0}
>
  Continuar ({selectedCheckboxes.length} seleccionada{selectedCheckboxes.length !== 1 ? 's' : ''})
</Button>
```

3. **Mejorado el click del contenedor**:
```tsx
onClick={(e) => {
  // Solo toggle si no se hizo click en el checkbox directamente
  if ((e.target as HTMLElement).tagName !== 'BUTTON') {
    const isChecked = selectedCheckboxes.includes(option.value)
    handleCheckboxChange(option.value, !isChecked)
  }
}}
```

4. **Agregado `stopPropagation` en el label**:
```tsx
<label
  htmlFor={option.value}
  onClick={(e) => e.stopPropagation()}
>
```

---

## 🧪 Cómo Verificar que Funciona

### Paso 1: Abrir consola del navegador
- F12 o Click derecho → Inspeccionar
- Ir a la pestaña "Console"

### Paso 2: Probar el Akinator
1. Ve a `/tu-celular-deseado`
2. Responde la primera pregunta (Ocupación)
3. En la segunda pregunta (Apps), marca 2-3 opciones
4. Deberías ver en consola:
   ```
   Checkbox changed: juegos true
   Checkbox changed: streaming true
   Checkbox changed: redes_sociales true
   ```

### Paso 3: Click en "Continuar"
- Deberías ver en consola:
  ```
  Botón clicked, selecciones: ['juegos', 'streaming', 'redes_sociales']
  ```
- La página debe avanzar a la siguiente pregunta

---

## 🐛 Otros Problemas Comunes

### Problema: Checkboxes no se marcan
**Causa**: Estado no se actualiza correctamente

**Solución**:
```tsx
const handleCheckboxChange = (value: string, checked: boolean) => {
  if (checked) {
    setSelectedCheckboxes(prev => [...prev, value])
  } else {
    setSelectedCheckboxes(prev => prev.filter(v => v !== value))
  }
}
```

### Problema: Botón siempre deshabilitado
**Causa**: `selectedCheckboxes.length` siempre es 0

**Debug**:
```tsx
console.log('Estado actual:', selectedCheckboxes)
console.log('Longitud:', selectedCheckboxes.length)
console.log('Botón deshabilitado?', selectedCheckboxes.length === 0)
```

### Problema: Estado no se resetea entre preguntas
**Causa**: Falta el `useEffect` con dependencia en `question.id`

**Solución**:
```tsx
useEffect(() => {
  setSelectedCheckboxes([])
}, [question.id])
```

---

## 🔍 Debug Checklist

Si el botón sigue sin funcionar, verifica:

- [ ] ¿Hay errores en la consola del navegador?
- [ ] ¿El estado `selectedCheckboxes` se actualiza al marcar opciones?
- [ ] ¿El botón tiene `disabled={false}` cuando hay selecciones?
- [ ] ¿El evento `onClick` del botón se ejecuta? (ver console.log)
- [ ] ¿Hay conflictos de CSS que bloqueen el click? (z-index, pointer-events)
- [ ] ¿El componente `Button` está correctamente importado?

---

## 🚀 Comandos Útiles

### Limpiar caché y reiniciar
```bash
# Limpiar .next
rm -rf .next

# Reinstalar dependencias
npm install

# Reiniciar servidor
npm run dev
```

### Ver logs en tiempo real
```bash
# En la terminal del servidor
npm run dev

# Buscar errores
grep -i "error" .next/server/app-paths-manifest.json
```

---

## ✅ Verificación Final

Después de aplicar los cambios:

1. **Reinicia el servidor**:
   ```bash
   npm run dev
   ```

2. **Limpia caché del navegador**:
   - Ctrl + Shift + R (Windows/Linux)
   - Cmd + Shift + R (Mac)

3. **Prueba el flujo completo**:
   - Pregunta 1: Selecciona ocupación → Funciona ✓
   - Pregunta 2: Marca 3 apps → Click "Continuar" → Funciona ✓
   - Pregunta 3: Selecciona presupuesto → Funciona ✓
   - Pregunta 4: Selecciona uso → Funciona ✓
   - Pregunta 5: Selecciona prioridad → Funciona ✓
   - Ver resultados → Funciona ✓

---

## 📞 Soporte

Si el problema persiste:

1. Revisa los logs de la consola del navegador
2. Verifica que todos los archivos estén guardados
3. Asegúrate de que el servidor esté corriendo en el puerto correcto
4. Prueba en modo incógnito para descartar problemas de caché

---

**Última actualización**: 27 de octubre, 2025
