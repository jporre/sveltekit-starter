---
description: Genera una plantilla de especificación de feature para proyectos BNEX
---

# Generador de Especificación de Feature

Genera una plantilla de especificación rápida para una nueva feature siguiendo el paradigma BNEX.

## Uso

Cuando el usuario solicite planificar una nueva feature, genera la siguiente plantilla completada:

```markdown
## Feature: [Nombre]

### Entidad

- Nombre: [entidad]
- Tabla: [nombre_tabla]

### Campos

| Campo    | Tipo   | Requerido | Validación            |
| -------- | ------ | --------- | --------------------- |
| [campo1] | string | sí        | nonEmpty              |
| [campo2] | string | sí        | nonEmpty              |
| [campo3] | string | no        | enum(opcion1,opcion2) |

### Operaciones y Permisos

- [ ] get*all*[entidad]s → público / leer:[entidad]
- [ ] get\_[entidad]\_by_id → público / leer:[entidad]
- [ ] create\_[entidad] → crear:[entidad]
- [ ] update\_[entidad] → editar:[entidad]
- [ ] delete\_[entidad] → eliminar:[entidad]

### Rutas

- /[feature] → lista pública
- /[feature]/[slug] → detalle público
- /[feature]/nuevo → crear (requiere permiso)
- /[feature]/[id]/editar → editar (requiere permiso)

### Archivos a Crear

- [ ] `src/lib/server/db/schema.ts` - Agregar tabla
- [ ] `src/routes/[feature]/[feature].remote.ts` - Queries y Forms
- [ ] `src/routes/[feature]/+page.svelte` - Lista
- [ ] `src/routes/[feature]/nuevo/+page.svelte` - Crear
- [ ] `src/routes/[feature]/[id]/+page.svelte` - Editar

### Flujo Principal

1. Usuario navega a /[feature]
2. Ve lista de items
3. Click en "Nuevo" → formulario
4. Llena campos → submit
5. Redirect a lista con nuevo item
```

## Preguntas para el Usuario

Si la información no está clara, preguntar:

1. ¿Quién puede hacer qué? (permisos verbo:sustantivo)
2. ¿Qué campos son obligatorios?
3. ¿Hay validaciones especiales?
4. ¿Qué pasa después de crear/editar? (redirect a dónde)
5. ¿La lista es pública o privada?
6. ¿Hay relaciones con otras entidades?
