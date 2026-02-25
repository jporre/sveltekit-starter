---
name: Security
description: Use when implementing authorization, permissions, or authentication in BNEX projects. Covers the verbo:sustantivo permission model, getLocals pattern, and securing Remote Functions.
allowed-tools: Read, Write, Edit, Glob
---

# Seguridad en Remote Functions BNEX

Esta skill proporciona el modelo de seguridad y autorización para proyectos BNEX. Se activa cuando el usuario trabaja con permisos, autorización, autenticación, o protección de Remote Functions.

## Principios

1. **hooks.server.ts** autentica y asigna `event.locals.user` y `event.locals.permissions`
2. **Permisos atómicos** con formato `verbo:sustantivo` (ej: `leer:documento`, `crear:post`)
3. **Remote functions siempre ejecutan en servidor** → verificación crítica aquí
4. **NO usar roles hardcodeados** (nada de `if role === 'admin'`)

## Formato de Permisos

```
verbo:sustantivo

Ejemplos:
- leer:documento
- crear:documento
- editar:documento
- eliminar:documento
- aprobar:solicitud
- exportar:informe
```

## Acceso a Locals en Remote Functions

```typescript
// Patrón base: query reutilizable para obtener locals
const getLocals = query(async () => {
  const {locals} = getRequestEvent()
  return locals
})
```

## Verificación de Permisos

### Patrón Simple (inline)

```typescript
export const get_documentos = query(async () => {
  const {user, permissions} = await getLocals()

  if (!user) {
    error(401, {message: 'No autenticado', code: 'AUTH_REQUIRED'})
  }

  if (!permissions?.includes('leer:documento')) {
    error(403, {message: 'Sin permiso para leer documentos', code: 'FORBIDDEN'})
  }

  return db.query.documento.findMany()
})
```

### Patrón con Helper (recomendado para DRY)

```typescript
const getLocals = query(async () => {
  const {locals} = getRequestEvent()
  return locals
})

async function requirePermission(permiso: string) {
  const {user, permissions} = await getLocals()

  if (!user) {
    error(401, {message: 'No autenticado', code: 'AUTH_REQUIRED'})
  }

  if (!permissions?.includes(permiso)) {
    error(403, {message: `Requiere permiso: ${permiso}`, code: 'FORBIDDEN'})
  }

  return user
}

// Uso
export const crear_documento = form(v.object({titulo: v.string(), contenido: v.string()}), async ({titulo, contenido}) => {
  const user = await requirePermission('crear:documento')

  await db.insert(documento).values({
    titulo,
    contenido,
    autorId: user.id,
  })

  redirect(303, '/documentos')
})
```

## Verificaciones Comunes

### Solo autenticación (sin permiso específico)

```typescript
export const get_mi_perfil = query(async () => {
  const {user} = await getLocals()
  if (!user) {
    error(401, {message: 'No autenticado', code: 'AUTH_REQUIRED'})
  }
  return user
})
```

### Con contexto adicional (ej: sector)

```typescript
export const get_informe = query(async () => {
  const {user} = await getLocals()
  if (!user?.sector) {
    error(401, {message: 'Usuario sin sector asignado', code: 'AUTH_REQUIRED'})
  }
  return db.query.informe.findFirst({
    where: (i, {eq}) => eq(i.sectorId, user.sector),
  })
})
```

### Múltiples permisos (cualquiera)

```typescript
async function requireAnyPermission(...permisos: string[]) {
  const {user, permissions} = await getLocals()
  if (!user) {
    error(401, {message: 'No autenticado', code: 'AUTH_REQUIRED'})
  }
  if (!permisos.some(p => permissions?.includes(p))) {
    error(403, {message: `Requiere uno de: ${permisos.join(', ')}`, code: 'FORBIDDEN'})
  }
  return user
}
```

## Errores Estructurados

```typescript
// Siempre usar objeto con message y code
error(401, {message: 'No autenticado', code: 'AUTH_REQUIRED'})
error(403, {message: 'Sin permiso', code: 'FORBIDDEN'})
error(404, {message: 'No encontrado', code: 'NOT_FOUND'})
```

## Mapeo de Operaciones a Permisos

| Operación | Permiso requerido                          |
| --------- | ------------------------------------------ |
| Listar    | público / leer:[entidad]                   |
| Ver       | público / leer:[entidad]                   |
| Crear     | crear:[entidad]                            |
| Editar    | editar:[entidad]                           |
| Eliminar  | eliminar:[entidad]                         |
| Acciones  | [accion]:[entidad] (ej: aprobar:solicitud) |

## Datos de Prueba Recomendados

Mantener usuarios de prueba con diferentes permisos:

| Email           | Password | Permisos                   |
| --------------- | -------- | -------------------------- |
| admin@test.com  | test123  | crear:_, editar:_, leer:\* |
| editor@test.com | test123  | crear:post, editar:post    |
| viewer@test.com | test123  | leer:post                  |
| none@test.com   | test123  | (ninguno)                  |
