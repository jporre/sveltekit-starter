---
name: Planning
description: Use when planning new features, creating implementation checklists, or documenting BNEX projects. Covers the 3-phase planning process, feature specifications, versioning, and CHANGELOG format.
allowed-tools: Read, Write, Edit, Glob
---

# Proceso de Planificación BNEX

Esta skill proporciona el proceso completo de planificación, implementación, testing y verificación para proyectos BNEX. Se activa cuando el usuario planifica nuevas features, necesita checklists de verificación, o trabaja con documentación del proyecto.

## Fase 1: Análisis del Requerimiento

Antes de escribir código, responder estas preguntas:

### 1.1 Identificar la Entidad Principal

```
¿Qué "cosa" estamos manipulando?
Ejemplo: Post, User, Comment, Product, Order
```

### 1.2 Mapear Operaciones Necesarias

| Operación | ¿Se necesita?                     |
| --------- | --------------------------------- |
| Listar    | query: get*all*[entidad]s         |
| Ver uno   | query: get\_[entidad]\_by_id/slug |
| Crear     | form: create\_[entidad]           |
| Editar    | form: update\_[entidad]           |
| Eliminar  | form: delete\_[entidad]           |
| Acciones  | form: [accion]\_[entidad]         |

### 1.3 Definir Campos y Validaciones

Para cada campo de la entidad:

- Nombre del campo
- Tipo (string, number, boolean, date)
- ¿Requerido?
- Validaciones especiales (email, min/max, regex)
- Mensaje de error personalizado

### 1.4 Definir Permisos (formato verbo:sustantivo)

| Operación | Permiso requerido        |
| --------- | ------------------------ |
| Listar    | público / leer:[entidad] |
| Ver       | público / leer:[entidad] |
| Crear     | crear:[entidad]          |
| Editar    | editar:[entidad]         |
| Eliminar  | eliminar:[entidad]       |
| Acciones  | [accion]:[entidad]       |

## Fase 2: Diseño de Estructura

### 2.1 Planificar Rutas y Archivos

```
/src/routes/
├── [feature]/
│   ├── [feature].remote.ts     ← Queries y Forms
│   ├── +page.svelte            ← Lista pública
│   └── /admin/
│       ├── +layout.server.ts   ← Guard de autorización
│       ├── +page.svelte        ← Dashboard admin
│       ├── /new/
│       │   └── +page.svelte    ← Formulario crear
│       └── /[id]/
│           └── +page.svelte    ← Formulario editar
```

### 2.2 Definir Contrato de Datos (Schema)

```typescript
// PLANIFICACIÓN - NO CÓDIGO AÚN
create_[entidad]_schema = {
  campo1: string, required, "Mensaje error"
  campo2: string, optional
  campo3: number, min(0), "Debe ser positivo"
}
```

### 2.3 Mapear Flujos de UI

```
FLUJO: Crear [Entidad]
1. Usuario navega a /[feature]/admin/new
2. Componente renderiza form con create_[entidad]
3. Usuario llena campos
4. Submit → validación Valibot
5. Si error → mostrar issues() en cada campo
6. Si ok → insertar en DB → redirect a lista
```

## Fase 3: Checklist de Implementación

### 3.1 Base de Datos (si nueva entidad)

- [ ] Definir schema en `src/lib/server/db/schema.ts`
- [ ] Ejecutar `pnpm db:push` o `pnpm db:generate && pnpm db:migrate`

### 3.2 Remote Functions

- [ ] Crear `[feature].remote.ts`
- [ ] Agregar `getLocals` query
- [ ] Implementar queries con verificación de permisos
- [ ] Implementar forms con validación y permisos

### 3.3 Componentes

- [ ] Crear rutas/páginas necesarias
- [ ] Implementar lista con `{#each await query()}`
- [ ] Implementar formularios con `{...form}` bindings
- [ ] Mostrar errores con `{#each field.issues()}`
- [ ] Agregar guards en `+layout.server.ts` si necesario

### 3.4 Integración

- [ ] Agregar `.refresh()` donde sea necesario
- [ ] Agregar navegación (links, redirects)

### 3.5 Testing con agent-browser

- [ ] Verificar servidor corriendo (`pnpm dev`)
- [ ] Probar happy path (crear, editar, listar)
- [ ] Probar validación (campos requeridos, formatos)
- [ ] Probar permisos (con y sin autorización)
- [ ] Capturar screenshots de evidencia

### 3.6 Documentación

- [ ] Crear/actualizar `docs/feature/[feature]/README.md`
- [ ] Si es feature nueva, verificar PRD en `docs/prd/`
- [ ] Si hay decisión técnica, documentar en `docs/arq/`

### 3.7 Verificación Final (SIEMPRE)

- [ ] `pnpm format` — formatear código
- [ ] `pnpm check:machine` — verificar tipos y linting
- [ ] Actualizar CHANGELOG.md

## Plantilla de Especificación Rápida

```markdown
## Feature: [Nombre]

### Entidad

- Nombre: [entidad]
- Tabla: [nombre_tabla]

### Campos

| Campo  | Tipo   | Requerido | Validación      |
| ------ | ------ | --------- | --------------- |
| title  | string | sí        | nonEmpty        |
| body   | string | sí        | nonEmpty        |
| status | string | no        | enum(draft,pub) |

### Operaciones y Permisos

- [x] get*all*[entidad]s → público
- [x] get\_[entidad]\_by_id → público
- [x] create\_[entidad] → crear:[entidad]
- [x] update\_[entidad] → editar:[entidad]
- [ ] delete\_[entidad] → eliminar:[entidad]

### Rutas

- /[feature] → lista pública
- /[feature]/[slug] → detalle público
- /[feature]/nuevo → crear (requiere permiso)
- /[feature]/[id]/editar → editar (requiere permiso)
```

## Preguntas Clave para el Usuario

Cuando el requerimiento no está claro, preguntar:

1. **¿Quién puede hacer qué?** (permisos verbo:sustantivo)
2. **¿Qué campos son obligatorios?**
3. **¿Hay validaciones especiales?** (formato, límites)
4. **¿Qué pasa después de crear/editar?** (redirect a dónde)
5. **¿La lista es pública o privada?**
6. **¿Hay relaciones con otras entidades?**

## Versionamiento

### Semantic Versioning (SemVer)

| Tipo  | Cuándo                         | Ejemplo       |
| ----- | ------------------------------ | ------------- |
| MAJOR | Cambios incompatibles          | 1.0.0 → 2.0.0 |
| MINOR | Nueva funcionalidad compatible | 1.0.0 → 1.1.0 |
| PATCH | Correcciones de bugs           | 1.0.0 → 1.0.1 |

### Conventional Commits

```
<tipo>(<alcance>): <descripción>

Tipos:
- feat:     Nueva funcionalidad → MINOR
- fix:      Corrección de bug → PATCH
- docs:     Solo documentación
- style:    Formato, espacios
- refactor: Refactorización
- perf:     Mejora de performance → PATCH
- test:     Tests
- chore:    Mantenimiento

BREAKING CHANGE: en footer → MAJOR
```

Ejemplos:

```bash
feat(posts): agregar sistema de comentarios
fix(auth): corregir validación de permisos en crear:post
docs(readme): actualizar instrucciones de instalación
```

## CHANGELOG.md Formato

```markdown
## [Unreleased]

### Agregado

- Nuevas features pendientes de release

## [1.2.0] - 2024-01-15

### Agregado

- Sistema de comentarios en posts
- Query `get_comments_by_post`

### Modificado

- Mejorada UI de listado

### Corregido

- Fix en validación de permisos
```

## Estructura de Documentación

```
/docs
├── /prd                        ← Product Requirement Documents
│   └── prd-XXX-nombre.md
├── /arq                        ← Arquitectura y decisiones técnicas
│   └── nombre-descriptivo.md
└── /feature                    ← Documentación por feature
    └── /[nombre]/
        └── README.md
```
