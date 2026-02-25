---
name: Remote Functions
description: Use when working with SvelteKit Remote Functions, query(), form(), Valibot validation, or implementing CRUD operations in BNEX projects. Covers .remote.ts file patterns, async components, and form bindings.
allowed-tools: Read, Write, Edit, Glob
---

# Remote Functions en SvelteKit

Esta skill proporciona el conocimiento completo del paradigma Remote Functions para proyectos BNEX. Se activa cuando el usuario trabaja con queries, forms, validación Valibot, o implementación de funcionalidades CRUD en SvelteKit.

## Estructura de Archivos

```
/src/routes
├── feature.remote.ts      # Funciones remotas por feature
├── +page.svelte           # Componente que usa las funciones
└── /sub-route
    └── +page.svelte
```

**Convención de nombres:**

- Archivos: `nombre.remote.ts`
- Funciones: `snake_case` (ej: `get_all_items`, `create_item`)

## Tipos de Remote Functions

### Query (Lectura de datos)

```typescript
// archivo.remote.ts
import {query, getRequestEvent} from '$app/server'
import * as v from 'valibot'

// Query simple - sin parámetros
export const get_all_items = query(async () => {
  return db.query.items.findMany()
})

// Query con parámetro validado
export const get_item_by_id = query(v.string(), async id => {
  return db.query.items.findFirst({
    where: (item, {eq}) => eq(item.id, id),
  })
})

// Query con acceso al request
export const get_current_user = query(async () => {
  const event = getRequestEvent()
  const session = await auth.api.getSession({
    headers: event.request.headers,
  })
  return session?.user || null
})
```

### Form (Mutaciones/Escritura)

```typescript
import {form, getRequestEvent} from '$app/server'
import {error, redirect} from '@sveltejs/kit'
import * as v from 'valibot'

export const create_item = form(
  // Schema de validación (Valibot)
  v.object({
    title: v.pipe(v.string(), v.nonEmpty('Título requerido')),
    body: v.pipe(v.string(), v.nonEmpty('Contenido requerido')),
  }),
  // Handler
  async ({title, body}) => {
    const event = getRequestEvent()
    const session = await auth.api.getSession({
      headers: event.request.headers,
    })
    if (!session?.user) {
      error(401, 'No autorizado')
    }

    await db.insert(items).values({
      title,
      body,
      authorId: session.user.id,
    })

    redirect(303, '/items')
  },
)
```

## Uso en Componentes Svelte

### Queries en Markup (Componentes Async)

```svelte
<script lang="ts">
import {get_all_items, get_item_by_id} from './items.remote'
import {page} from '$app/state'
</script>

<!-- Lista con await directo en markup -->
{#each await get_all_items() as item (item.id)}
  <div>{item.title}</div>
{/each}

<!-- Item individual con parámetro -->
{#await get_item_by_id(page.params.id)}
  <p>Cargando...</p>
{:then item}
  <h1>{item.title}</h1>
{/await}
```

### Queries con Estado Reactivo

```svelte
<script lang="ts">
import {get_current_user} from './user.remote'

const user = $derived(await get_current_user())
</script>

{#if user}
  <p>Hola, {user.email}</p>
{/if}
```

### Forms con Binding Completo

```svelte
<script lang="ts">
import {create_item} from './items.remote'
</script>

<form {...create_item}>
  <div>
    <label>
      Título:
      <input {...create_item.fields.title.as('text')} />
    </label>
    {#each create_item.fields.title.issues() as issue}
      <p class="error">{issue.message}</p>
    {/each}
  </div>

  <div>
    <label>
      Contenido:
      <textarea {...create_item.fields.body.as('text')}></textarea>
    </label>
    {#each create_item.fields.body.issues() as issue}
      <p class="error">{issue.message}</p>
    {/each}
  </div>

  <button type="submit">Crear</button>
</form>
```

### Forms para Edición (con valores iniciales)

```svelte
<script lang="ts">
import {page} from '$app/state'
import {get_item_by_id, update_item} from './items.remote'

const item = await get_item_by_id(page.params.id!)
</script>

<form {...update_item}>
  <input type="hidden" name="id" value={item?.id} />
  <input {...update_item.fields.title.as('text')} value={item?.title} />
  <textarea {...update_item.fields.body.as('text')}>{item?.body}</textarea>
  <button type="submit">Actualizar</button>
</form>
```

### Refresh de Queries

```svelte
<script lang="ts">
import {get_current_user} from './user.remote'
import {authClient} from '$lib/auth-client'
import {goto} from '$app/navigation'

async function logout() {
  await authClient.signOut({
    fetchOptions: {
      onSuccess: async () => {
        await get_current_user().refresh()
        goto('/login')
      },
    },
  })
}
</script>
```

## Patrones de Validación con Valibot

```typescript
import * as v from 'valibot'

// String requerido con mensaje personalizado
v.pipe(v.string(), v.nonEmpty('Campo requerido'))

// Email
v.pipe(v.string(), v.email('Email inválido'))

// Número
v.pipe(v.number(), v.minValue(0, 'Debe ser positivo'))

// Objeto completo
v.object({
  name: v.pipe(v.string(), v.nonEmpty()),
  email: v.pipe(v.string(), v.email()),
  age: v.optional(v.number()),
})
```

## Imports Importantes

```typescript
// En archivos .remote.ts
import {form, query, getRequestEvent} from '$app/server'
import {error, redirect} from '@sveltejs/kit'
import * as v from 'valibot'

// En componentes .svelte
import {page} from '$app/state'
import {goto} from '$app/navigation'
import {resolve} from '$app/paths'
```

## Checklist de Implementación

1. Crear archivo `.remote.ts` en la ruta correspondiente
2. Definir queries para lectura de datos
3. Definir forms para mutaciones con validación Valibot
4. Importar en componente desde `./archivo.remote`
5. Usar `await` en markup para queries
6. Spread form y fields para formularios
7. Mostrar errores con `fields.campo.issues()`
8. Agregar autorización si es necesario con `getRequestEvent()`

## Anti-patrones (NO hacer)

- NO usar `+page.server.ts` con `load` para datos que pueden ser queries
- NO crear APIs REST tradicionales en `+server.ts` para CRUD simple
- NO manejar estado de formularios manualmente
- NO validar en el cliente separado del servidor
- NO usar `fetch` para llamar a tus propias remote functions

## SÍ Hacer

- Usar `query()` para toda lectura de datos
- Usar `form()` para toda mutación
- Validar con Valibot en el schema del form
- Usar `getRequestEvent()` para acceso a sesión/headers
- Usar `redirect()` después de mutaciones exitosas
- Usar `.refresh()` para invalidar queries después de acciones
