---
description: Ejecuta el checklist de verificación final para proyectos BNEX
---

# Verificación Final BNEX

Ejecuta el checklist de verificación final antes de dar por terminada una tarea.

## Pasos

1. **Formatear código**

   ```bash
   pnpm format
   ```

2. **Verificar tipos y linting**

   ```bash
   pnpm check:machine
   ```

3. **Verificar que el servidor inicia**

   ```bash
   pnpm dev
   ```

   (verificar que no hay errores en consola)

4. **Revisar CHANGELOG.md**
   - Si hay cambios significativos, agregar entrada al inicio:

   ```markdown
   ## [Fecha] - Descripción breve

   ### Agregado

   - Nueva funcionalidad X

   ### Modificado

   - (si aplica)

   ### Corregido

   - (si aplica)
   ```

## Orden de Verificación

```
1. pnpm format         → Código formateado
2. pnpm check:machine  → Sin errores de tipos/lint
3. pnpm dev            → Servidor inicia sin errores
4. CHANGELOG.md        → Cambios documentados
5. git commit          → Listo para commit
```

## Si hay errores

- **Errores de tipos**: Verificar imports correctos, verificar que el schema coincide con tipos
- **Errores de lint**: Seguir las sugerencias del linter
- **Format cambia muchos archivos**: Solo commitear archivos de la feature actual
