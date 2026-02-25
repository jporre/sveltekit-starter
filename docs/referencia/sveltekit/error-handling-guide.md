# Guía de Manejo de Errores en SvelteKit

## Descripción General

Este proyecto utiliza el sistema de manejo de errores de SvelteKit con errores tipados personalizados para proporcionar una mejor experiencia de usuario y facilitar la depuración.

## Arquitectura de Errores

### 1. Interfaz de Error Personalizada (src/app.d.ts)

```typescript
interface Error {
  message: string // Mensaje descriptivo del error
  code: string // Código único del error para identificación
  timestamp?: string // Timestamp opcional para logs
}
```

### 2. Páginas de Error

#### error.html (Fallback)

- **Ubicación**: `src/error.html`
- **Uso**: Errores que ocurren en:
  - Hook `handle`
  - Rutas `+server.js`
  - Root layout (`+layout.js` o `+layout.server.js`)
- **Características**:
  - HTML estático con CSS inline
  - Funciona sin JavaScript
  - Diseño responsive
  - Branding de Snuuper

#### +error.svelte (Componente)

- **Ubicación**: `src/routes/+error.svelte`
- **Uso**: Errores que ocurren en:
  - Funciones `load`
  - Componentes de página
  - Cualquier error dentro de la aplicación SvelteKit
- **Características**:
  - Usa componentes shadcn-svelte
  - Muestra código de error tipado
  - Información de depuración en desarrollo
  - Acciones del usuario (volver, inicio, recargar)

## Códigos de Error

### Autenticación (401)

- `AUTH_REQUIRED`: Usuario no autenticado

### Validación (400)

- `INVALID_TITLE_LENGTH`: Título fuera del rango 5-200 caracteres
- `INVALID_PROJECT_ID`: ID de proyecto inválido
- `INVALID_ENFOQUES_COUNT`: Cantidad de enfoques inválida (1-5)
- `INVALID_ENFOQUES`: Enfoques seleccionados no válidos
- `NO_EXTRACTOS_SELECTED`: No se seleccionó ningún extracto
- `INVALID_EXTRACTOS`: Extractos seleccionados no válidos
- `CONCEPTO_REQUIRED`: Falta concepto generado
- `ENFOQUES_REQUIRED`: Faltan enfoques generados
- `EXTRACTOS_REQUIRED`: Faltan extractos generados

### Autorización (403)

- `FORBIDDEN`: Sin permisos para acceder al recurso

### No Encontrado (404)

- `PROJECT_NOT_FOUND`: Proyecto no encontrado

### Rate Limiting (429)

- `RATE_LIMIT_EXCEEDED`: Límite de rate de API excedido

### Errores del Servidor (500)

- `PROMPTS_NOT_CONFIGURED`: Prompts del sistema no configurados
- `INVALID_ENFOQUES_GENERATED`: Número incorrecto de enfoques generados
- `API_CONFIG_ERROR`: Configuración de API inválida
- `AI_SERVICE_ERROR`: Error del servicio de IA
- `INVALID_AI_RESPONSE`: Respuesta inválida del servicio de IA
- `AI_PARSE_ERROR`: Error al parsear respuesta de IA
- `AI_INCOMPLETE_RESPONSE`: Respuesta incompleta de IA
- `INVALID_AI_FORMAT`: Formato de respuesta de IA inválido
- `AI_INCOMPLETE_ENFOQUES`: Respuesta incompleta de enfoques
- `AI_PARSE_ENFOQUES_ERROR`: Error al parsear enfoques
- `AI_INCOMPLETE_EXTRACTO`: Respuesta incompleta de extracto
- `INVALID_SECCIONES_FORMAT`: Formato de secciones inválido
- `AI_PARSE_EXTRACTO_ERROR`: Error al parsear extracto
- `AI_INCOMPLETE_PUBLICACION`: Respuesta incompleta de publicación
- `AI_PARSE_PUBLICACION_ERROR`: Error al parsear publicación

### Servicio No Disponible (503)

- `AI_SERVICE_UNAVAILABLE`: Servicio de IA temporalmente no disponible

### Timeout (504)

- `TIMEOUT`: Operación tomó demasiado tiempo

## Uso en Código

### Lanzar Errores Esperados

```typescript
import {error} from '@sveltejs/kit'

// Error simple
if (!user) {
  error(401, {
    message: 'Usuario no autenticado',
    code: 'AUTH_REQUIRED',
  })
}

// Error con información adicional
if (!proyecto) {
  error(404, {
    message: 'Proyecto no encontrado',
    code: 'PROJECT_NOT_FOUND',
  })
}
```

### En Funciones Load

```typescript
export async function load({params}) {
  const proyecto = await getProyecto(params.id)

  if (!proyecto) {
    error(404, {
      message: 'Proyecto no encontrado',
      code: 'PROJECT_NOT_FOUND',
    })
  }

  return {proyecto}
}
```

### En API Endpoints

```typescript
export async function POST({request, locals}) {
  if (!locals.user) {
    error(401, {
      message: 'Autenticación requerida',
      code: 'AUTH_REQUIRED',
    })
  }

  // ... lógica del endpoint
}
```

## Mejores Prácticas

### 1. Usar Códigos de Estado HTTP Apropiados

- `400`: Errores de validación del cliente
- `401`: No autenticado
- `403`: No autorizado (sin permisos)
- `404`: Recurso no encontrado
- `429`: Rate limit excedido
- `500`: Errores del servidor
- `503`: Servicio no disponible
- `504`: Timeout

### 2. Proporcionar Mensajes Claros

```typescript
// ❌ Mal
error(400, {message: 'Error', code: 'ERR'})

// ✅ Bien
error(400, {
  message: 'El título debe tener entre 5 y 200 caracteres',
  code: 'INVALID_TITLE_LENGTH',
})
```

### 3. Usar Códigos Consistentes

- Usar UPPER_SNAKE_CASE para códigos
- Ser descriptivo pero conciso
- Agrupar por categoría (AUTH*, INVALID*, AI\_, etc.)

### 4. No Capturar Errores de SvelteKit

```typescript
// ❌ Mal - SvelteKit no puede manejar el error
try {
  if (!user) error(401, {message: '...', code: '...'})
} catch (e) {
  console.error(e)
}

// ✅ Bien - Dejar que SvelteKit maneje el error
if (!user) error(401, {message: '...', code: '...'})
```

## Testing de Errores

### Probar Diferentes Escenarios

```typescript
// En tests
import {expect, test} from '@playwright/test'

test('should show 404 error for non-existent project', async ({page}) => {
  await page.goto('/proyecto/invalid-id')

  // Verificar que se muestra la página de error
  await expect(page.locator('text=404')).toBeVisible()
  await expect(page.locator('text=Proyecto No Encontrado')).toBeVisible()
})
```

## Monitoreo de Errores

### Hook handleError (Opcional)

Para implementar logging de errores en producción, puedes añadir en `src/hooks.server.ts`:

```typescript
export function handleError({error, event}) {
  // Log to external service (Sentry, etc.)
  console.error('Error occurred:', {
    message: error.message,
    code: error.code,
    path: event.url.pathname,
    timestamp: new Date().toISOString(),
  })

  // Return sanitized error for client
  return {
    message: error.message,
    code: error.code,
    timestamp: new Date().toISOString(),
  }
}
```

## Referencias

- [SvelteKit Error Handling](https://svelte.dev/docs/kit/errors)
- [HTTP Status Codes](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status)
- [Custom Error Pages](https://svelte.dev/docs/kit/errors#responses)
