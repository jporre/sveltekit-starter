---
name: State Management
description: Use when working with state management in BNEX SvelteKit projects. Covers $state, $derived, Context API, URL search params, Snapshots, and patterns for server-safe state handling.
allowed-tools: Read, Write, Edit, Glob
---

# Manejo de Estado BNEX

Esta skill proporciona el conocimiento de manejo de estado para proyectos BNEX con SvelteKit Remote Functions. Se activa cuando el usuario trabaja con $state, $derived, Context API, URL state, o Snapshots.

## Principios Fundamentales

```
⚠️  NUNCA almacenar estado de usuario en variables de módulo
    (El servidor es compartido entre usuarios)

✓ Estado del servidor  → Remote Functions (query/form)
✓ Estado de componente → $state, $derived
✓ Estado compartido    → Context API
✓ Estado persistente   → URL search params
✓ Estado efímero UI    → Snapshots
```

## Anti-patrón: Estado Compartido en Servidor

```typescript
// ❌ NUNCA HACER ESTO - expone datos entre usuarios
let user // Variable de módulo compartida

export const get_data = query(async () => {
  return {user} // Un usuario ve datos de otro
})
```

## Fuente de Verdad: Remote Functions

```svelte
<script lang="ts">
import {get_user} from './user.remote'
import {get_posts} from './posts.remote'

const user = $derived(await get_user())
const posts = $derived(await get_posts())
</script>
```

## Estado Local de Componente

### $state para Estado Mutable

```svelte
<script lang="ts">
let isOpen = $state(false)
let count = $state(0)
let items = $state<string[]>([])
</script>

<button onclick={() => (isOpen = !isOpen)}> Toggle </button>
```

### $derived para Estado Calculado

```svelte
<script lang="ts">
let {data} = $props()

// ✓ CORRECTO: se recalcula cuando data cambia
let wordCount = $derived(data.content.split(' ').length)
let readingTime = $derived(Math.ceil(wordCount / 200))

// ❌ INCORRECTO: no se actualiza en navegación
const wordCount = data.content.split(' ').length
</script>
```

### Forzar Remontaje con {#key}

```svelte
<script>
import {page} from '$app/state'
</script>

{#key page.url.pathname}
  <Editor {data} /> <!-- Se remonta completamente -->
{/key}
```

## Estado Compartido con Context

### Definir Context (Layout)

```svelte
<!-- +layout.svelte -->
<script lang="ts">
import {setContext} from 'svelte'
import {get_user} from './user.remote'

const user = $derived(await get_user())

// Pasar función para mantener reactividad
setContext('user', () => user)
</script>

{@render children()}
```

### Consumir Context (Componente hijo)

```svelte
<script lang="ts">
import {getContext} from 'svelte'

const getUser = getContext<() => User>('user')
const user = $derived(getUser())
</script>

<p>Hola, {user?.name}</p>
```

### Patrón con Tipo Seguro

```typescript
// src/lib/contexts.ts
import {getContext, setContext} from 'svelte'

const USER_CTX = Symbol('user')

export function setUserContext(getter: () => User | null) {
  setContext(USER_CTX, getter)
}

export function getUserContext(): () => User | null {
  return getContext(USER_CTX)
}
```

## Estado en URL (Persistente/Compartible)

Para estado que debe:

- Sobrevivir recargas
- Ser compartible via link
- Afectar SSR

```svelte
<script lang="ts">
import {page} from '$app/state'
import {goto} from '$app/navigation'

const sort = $derived(page.url.searchParams.get('sort') || 'date')
const order = $derived(page.url.searchParams.get('order') || 'desc')

function setSort(newSort: string) {
  const url = new URL(page.url)
  url.searchParams.set('sort', newSort)
  goto(url, {replaceState: true})
}
</script>

<!-- Links que actualizan estado -->
<a href="?sort=price&order=asc">Ordenar por precio</a>

<!-- O programáticamente -->
<button onclick={() => setSort('name')}> Ordenar por nombre </button>
```

### Cuándo Usar URL vs Estado Local

| URL (searchParams)         | Estado Local ($state)             |
| -------------------------- | --------------------------------- |
| Filtros de búsqueda        | Modales abiertos/cerrados         |
| Ordenamiento de tablas     | Tooltips, dropdowns               |
| Paginación                 | Estado de formularios en progreso |
| Tabs/vistas seleccionadas  | Animaciones temporales            |
| Cualquier cosa compartible |                                   |

## Snapshots (Estado Efímero de Navegación)

Para preservar estado UI durante navegación back/forward:

```svelte
<script lang="ts">
import type {Snapshot} from './$types'

let comment = $state('')
let accordionOpen = $state(false)

export const snapshot: Snapshot<{comment: string; open: boolean}> = {
  capture: () => ({comment, open: accordionOpen}),
  restore: value => {
    comment = value.comment
    accordionOpen = value.open
  },
}
</script>

<textarea bind:value={comment}></textarea>
```

Usar para:

- Contenido de textarea en progreso
- Scroll position
- Acordeones expandidos
- Estado de UI que no va en URL

## Resumen: Dónde Poner Cada Tipo de Estado

| Tipo de Estado     | Solución                 |
| ------------------ | ------------------------ |
| Datos del servidor | Remote Functions (query) |
| Usuario actual     | query + Context          |
| UI del componente  | $state                   |
| Valores calculados | $derived                 |
| Filtros/orden      | URL searchParams         |
| Estado compartido  | Context API              |
| Back/forward state | Snapshots                |

## Configuración Requerida

```javascript
// svelte.config.js
export default {
  kit: {
    experimental: {
      remoteFunctions: true, // OBLIGATORIO
    },
  },
  compilerOptions: {
    experimental: {
      async: true, // Para componentes async
    },
  },
}
```
