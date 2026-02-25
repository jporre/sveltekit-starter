A continuación tienes una guía pensada para devs **muy buenos en React** que llegan a **SvelteKit moderno (Svelte 5 + SvelteKit 2)** y se tropiezan con los “clásicos” por cambiar de mental model.

---

## El cambio de mindset en 60s (React → SvelteKit)

**En React (SPA típico):**

- “La app vive en el browser”
- Fetch en `useEffect`
- Router y data fetching se arman con libs
- Errores = `try/catch` + UI states

**En SvelteKit:**

- SSR por defecto + hidratación → componentes pueden correr en server y en client ([Svelte][1])
- Data-first con `load`/actions (y ahora remote functions) ([Svelte][2])
- Router y layouts son nativos (filesystem) ([Svelte][3])
- `error(...)`/`redirect(...)` son **control flow** (se lanzan), no “errores inesperados” ([Svelte][4])

---

# 1) Remote Functions: úsalo para casi todo el manejo de datos (sin “API glue”)

Remote functions te dejan escribir funciones “server” que desde el cliente se convierten en wrappers `fetch` hacia un endpoint generado. Se exportan desde archivos `.remote.ts` y hay 4 tipos: `query`, `form`, `command`, `prerender`. ([Svelte][5])

### Activación (opt-in)

Tienes que habilitarlo en `svelte.config` (`kit.experimental.remoteFunctions`) y, si quieres `await` directo en componentes, `compilerOptions.experimental.async`. ([Svelte][5])

### Dónde vivirán (importantísimo para estructura)

- Los `.remote.ts` pueden estar en cualquier parte de `src` **excepto dentro de `src/lib/server`**. ([Svelte][5])
- Lo normal en “feature-first”: `src/lib/features/<feature>/data.remote.ts`.

### Qué tipo usar (regla simple)

- **`query`**: leer datos (listados, detalle, stats).
- **`form`**: mutaciones ligadas a formularios (crear/editar con validación y UX “native-ish”).
- **`command`**: mutaciones tipo botón/acción (toggle, complete, retry, etc.), sin forma de “form”.
- **`prerender`**: casos especiales para pre-render remoto.

### Ejemplo real: “pendientes” (listado + crear + completar)

**A. Server-only (repo/service/policies) dentro del feature**

```ts
// src/lib/features/pendientes/server/repo.server.ts
export type Pendiente = {id: string; title: string; done: boolean; createdAt: Date}

export async function listPendientes(orgId: string) {
  // DB real aquí
  return [{id: '1', title: 'Pagar factura', done: false, createdAt: new Date()}] satisfies Pendiente[]
}

export async function createPendiente(orgId: string, title: string) {
  return {id: crypto.randomUUID(), title, done: false, createdAt: new Date()} satisfies Pendiente
}

export async function completePendiente(orgId: string, id: string) {
  // update DB
}
```

**B. Remote functions (en el feature, NO en lib/server)**

```ts
// src/lib/features/pendientes/data.remote.ts
import {query, form, command, getRequestEvent} from '$app/server'
import * as v from 'valibot'
import {listPendientes, createPendiente, completePendiente} from './server/repo.server'

function requireUser() {
  // OJO: getRequestEvent debe poder ejecutarse sin “perder el contexto” (evita llamarlo después de awaits raros)
  // En entornos sin AsyncLocalStorage debe llamarse sincrónicamente. :contentReference[oaicite:7]{index=7}
  const {locals} = getRequestEvent()
  if (!locals.user) throw new Error('Unauthenticated')
  return locals.user
}

// QUERY: leer
export const getPendientes = query(async () => {
  const user = requireUser()
  return listPendientes(user.orgId)
})

// FORM: crear (con validación)
export const newPendiente = form(
  v.object({
    title: v.pipe(v.string(), v.minLength(2), v.maxLength(140)),
  }),
  async ({title}) => {
    const user = requireUser()
    await createPendiente(user.orgId, title)
    return {ok: true}
  },
)

// COMMAND: completar
export const markDone = command(v.object({id: v.string()}), async ({id}) => {
  const user = requireUser()
  await completePendiente(user.orgId, id)
  return {ok: true}
})
```

**C. UI moderna (Svelte 5 runes + await)**

```svelte
<!-- src/lib/features/pendientes/ui/PendientesPage.svelte -->
<script lang="ts">
import {getPendientes, newPendiente, markDone} from '../data.remote'

// query cacheada “mientras está en la página”:
// getPendientes() === getPendientes() :contentReference[oaicite:8]{index=8}
const pendientesQ = getPendientes()
</script>

<h1>Pendientes</h1>

{#if pendientesQ.loading}
  <p>Cargando...</p>
{:else if pendientesQ.error}
  <p>Error: {pendientesQ.error.message}</p>
{:else}
  <ul>
    {#each pendientesQ.current as p (p.id)}
      <li>
        <label>
          <input
            type="checkbox"
            checked={p.done}
            onchange={async () => {
              await markDone({id: p.id})
              // queries NO se invalidan solas: refresca explícitamente :contentReference[oaicite:9]{index=9}
              pendientesQ.refresh()
            }}
          />
          {p.title}
        </label>
      </li>
    {/each}
  </ul>
{/if}

<form {...newPendiente}>
  <input name="title" placeholder="Nuevo pendiente" value={newPendiente.fields.title.value} />
  {#if newPendiente.errors.title}
    <p>{newPendiente.errors.title}</p>
  {/if}
  <button>Crear</button>
</form>
```

### Gotchas típicos viniendo de React

- “Hago un endpoint y luego fetch desde el componente” → en SvelteKit, eso suele ser overhead. Remote functions ya genera el endpoint. ([Svelte][5])
- Muté y “por qué no se refresca la lista” → las `query` se refrescan con `refresh()` (o invalidación manual). ([Svelte][5])
- “Metí el .remote.ts en `src/lib/server`” → no va, está explícitamente excluido. ([Svelte][5])
- Necesitas evitar N+1 → existe `query.batch` para batchear requests del mismo macrotask. ([Svelte][5])

---

# 2) Layouts: cómo funcionan de verdad (y por qué te dan performance gratis)

### Qué es un layout

Un `+layout.svelte` envuelve todas las páginas debajo del mismo directorio para compartir UI (nav, sidebar, etc.). ([Svelte][6])
En SvelteKit moderno (Svelte 5), el layout debe renderizar `children` con `@render children()`. ([Svelte][3])
**Root layout mínimo**

```svelte
<!-- src/routes/+layout.svelte -->
<script lang="ts">
let {children} = $props()
</script>

{@render children()}
```

([Svelte][3])

### Layout data: lo importante

- Los layouts pueden tener `+layout.server.ts` / `+layout.ts` con `load`.
- Esa data se hereda hacia abajo.
- Y lo mejor: **cuando navegas entre páginas “hermanas”, el layout no tiene por qué recargarse**, así que no repites queries globales si no cambia nada. ([Svelte][7])

### `parent()` (cuando un child load necesita data del layout)

Las load functions tienen helpers (`fetch`, `setHeaders`, `parent`, `depends`, `untrack`). ([Svelte][2])
Y un detalle clave: un **universal load** puede leer data de un **server load** padre, pero no al revés. ([Svelte][8])

### “Break out” de layouts (muy útil para apps reales)

Puedes romper la jerarquía con `+page@...` y `+layout@...` para que una parte no herede layouts de arriba (por ejemplo, un embed o una landing sin sidebar). ([Svelte][9])

---

# 3) Reactividad + carga de datos para performance (runes + load)

Aquí es donde muchos React devs se pierden: en SvelteKit no “tienes que” hacer fetch en mount.

## 3.1 `+page.server.ts` para el render inicial rápido

Un `+page.server.ts` corre **solo en el server incluso cuando navegas client-side**, así que es perfecto para data real (DB, secrets). ([Svelte][10])

Universal load (`+page.ts`) corre en server (SSR) pero también en el browser durante hidratación y navegación. ([Svelte][11])
Conclusión: **si hay secretos, DB, o libs pesadas → server load**.

## 3.2 Filtrar/ordenar sin re-fetch (cuando el dataset es razonable)

Usa `runes` para que el UI sea instantáneo:

- `$state` para estado local (con reactividad profunda en objetos/arrays). ([Svelte][12])
- `$derived` para filtros/sorts (sin side-effects). ([Svelte][13])
- `$effect` solo para side-effects y sincronización. ([Svelte][14])

**Ejemplo: filtrar/ordenar en el cliente**

```svelte
<script lang="ts">
let {data} = $props()

let q = $state('')
let sort = $state<'new' | 'old'>('new')

let filtered = $derived(() => {
  const base = data.pendientes.filter(p => p.title.toLowerCase().includes(q.trim().toLowerCase()))

  base.sort((a, b) => (sort === 'new' ? b.createdAt.getTime() - a.createdAt.getTime() : a.createdAt.getTime() - b.createdAt.getTime()))

  return base
})
</script>

<input bind:value={q} placeholder="Buscar..." />
<select bind:value={sort}>
  <option value="new">Más nuevos</option>
  <option value="old">Más viejos</option>
</select>

<ul>
  {#each filtered as p (p.id)}
    <li>{p.title}</li>
  {/each}
</ul>
```

## 3.3 Cuando el dataset es grande: filtra/ordena server-side con remote query

Patrón: `query({ q, sort, page })` y refrescas con cambios.

Y para evitar “refetch spam”, usa `$effect` con debounce:

```svelte
<script lang="ts">
import {searchPendientes} from '../data.remote'

let q = $state('')
let sort = $state<'new' | 'old'>('new')

let resultQ = $state(searchPendientes({q: '', sort: 'new'}))

$effect(() => {
  const t = setTimeout(() => {
    resultQ = searchPendientes({q, sort})
  }, 200)

  return () => clearTimeout(t)
})
</script>
```

## 3.4 Invalidation (cuando quieres refrescar `load` de forma inteligente)

SvelteKit trackea dependencias de `load` por `fetch(...)` o `depends(...)`. ([Svelte][15])
Luego puedes disparar `invalidate(...)` para re-ejecutar loads que dependan de eso. ([Svelte][16])

---

# 4) Rutas inteligentes + feature-first / vertical slice (para que el repo no se vuelva un laberinto)

La idea: `src/routes` es “wiring” de URL. La feature vive en `src/lib/features/<feature>`.

**Estructura recomendada**

```txt
src/lib/features/pendientes/
  index.ts
  ui/
    PendientesPage.svelte
  server/
    repo.server.ts
    service.server.ts
    policies.server.ts
    page.server.ts
  data.remote.ts
  schemas.ts
  types.ts

src/routes/(app)/pendientes/
  +page.svelte
  +page.server.ts
```

**Route ultra thin**

```svelte
<!-- src/routes/(app)/pendientes/+page.svelte -->
<script lang="ts">
import PendientesPage from '$lib/features/pendientes/ui/PendientesPage.svelte'
</script>

<PendientesPage />
```

```ts
// src/routes/(app)/pendientes/+page.server.ts
export {load, actions} from '$lib/features/pendientes/server/page.server'
```

**Layout break-out**: cuando quieras separar marketing/auth/app sin hacks, usa route groups `(app)` y layouts que no se mezclen; y si necesitas romper herencia, `+page@...` / `+layout@...`. ([Svelte][9])

---

# 5) Errores en SvelteKit: fail vs error vs redirect (y cómo dejar de “try/catch-lear” todo)

Aquí se nota quién viene de React/Express y quién entiende SvelteKit.

## 5.1 `fail(...)` (solo en form actions)

`fail` crea un resultado de acción fallida y vuelve a renderizar la página con:

- `page.status` con el status
- `form` con la data (incluyendo errores de validación) ([Svelte][17])

Ejemplo:

```ts
import {fail} from '@sveltejs/kit'

export const actions = {
  create: async ({request}) => {
    const data = await request.formData()
    const title = String(data.get('title') ?? '')

    if (title.length < 2) {
      return fail(400, {title, error: 'Muy corto'})
    }

    // ...guardar
    return {ok: true}
  },
}
```

([Svelte][17])

## 5.2 `error(status, body)` (error esperado)

`error(...)` lanza una excepción **esperada** que SvelteKit captura, setea status y renderiza el `+error.svelte` más cercano. ([Svelte][18])

Y ojo: cuando usas `error(...)` durante manejo de request, SvelteKit devuelve la respuesta **sin pasar por `handleError`**, así que úsalo para “errores controlados”. ([Svelte][4])

## 5.3 `redirect(status, location)` (control flow)

`redirect(...)` también “throws” y corta ejecución. Status típico después de POST: **303**. ([Svelte][19])

SvelteKit lo deja usar en `load`, actions, endpoints y hooks. ([Svelte][19])

## 5.4 No hagas `try/catch` encima de `error/redirect` (o si lo haces, rethrow)

El doc de `error` y `redirect` lo dice directo: si lo capturas, impides que SvelteKit lo maneje. ([Svelte][4])

Si por alguna razón necesitas un `try/catch` (por ejemplo, para mapear errores de DB), el patrón sano es:

- Re-lanzar redirects y http errors
- Mapear el resto a `error(500, ...)` o dejar que sea inesperado

SvelteKit te da helpers como `isRedirect`, `isHttpError` para reconocerlos. ([Svelte][4])

## 5.5 Error pages (UI estable)

- Personaliza `src/routes/+error.svelte` para UX consistente. ([Svelte][20])
- Fallback global: `src/error.html` (cuando el request espera HTML). ([Svelte][3])
- Dependiendo del `Accept` header, un error puede responder HTML o JSON. ([Svelte][3])

---

## Otros “clásicos” que rompen a devs React (vale oro para tu reclutamiento)

### A) “Shared state en server” (data leak entre usuarios)

En SvelteKit, el server maneja múltiples requests; si guardas estado en módulos (singletons) puedes compartir accidentalmente datos entre usuarios. El doc de state management lo advierte explícitamente. ([Svelte][21])

**Regla:** nada de “cache global mutable” salvo que esté diseñado como cache real (y con cuidado).

### B) Browser-only APIs en SSR

Como SSR/hydration es default, componentes deben poder correr en ambos lados. Si tocas `window/document` sin guardas, rompes SSR. ([Svelte][1])

---

# Mini “cheat sheet” para evaluar candidatos (React → SvelteKit moderno)

Pídeles que te expliquen (con ejemplos):

1. Diferencia entre `+page.server.ts` y `+page.ts` y por qué importa ([Svelte][10])
2. Qué significa que `redirect` “throws” y qué pasa si lo capturas ([Svelte][19])
3. Cómo se refresca una remote `query` y por qué no se “autoinvalida” ([Svelte][5])
4. Cómo usar `parent()` correctamente y el límite server vs universal ([Svelte][8])
5. Por qué layouts mejoran performance (layout data no se recarga siempre) ([Svelte][7])

---

Si quieres, te dejo este mismo contenido convertido en un documento “training pack” de onboarding (con ejercicios y “expected answer”), para que cualquier dev React llegue a SvelteKit con el mindset correcto en 1–2 días de práctica.

[1]: https://svelte.dev/docs/kit/page-options?utm_source=chatgpt.com 'Page options • SvelteKit Docs'
[2]: https://svelte.dev/docs/kit/load?utm_source=chatgpt.com 'Loading data • SvelteKit Docs'
[3]: https://svelte.dev/docs/kit/routing?utm_source=chatgpt.com 'Routing • SvelteKit Docs'
[4]: https://svelte.dev/docs/kit/%40sveltejs-kit?utm_source=chatgpt.com '@sveltejs/kit • SvelteKit Docs'
[5]: https://svelte.dev/docs/kit/remote-functions?utm_source=chatgpt.com 'Remote functions • SvelteKit Docs'
[6]: https://svelte.dev/tutorial/kit/layouts?utm_source=chatgpt.com 'Routing / Layouts • Svelte Tutorial'
[7]: https://svelte.dev/tutorial/kit/layout-data?utm_source=chatgpt.com 'Loading data / Layout data • Svelte Tutorial'
[8]: https://svelte.dev/tutorial/kit/await-parent?utm_source=chatgpt.com 'Advanced loading / Using parent data • Svelte Tutorial'
[9]: https://svelte.dev/docs/kit/advanced-routing?utm_source=chatgpt.com 'Advanced routing • SvelteKit Docs'
[10]: https://svelte.dev/tutorial/kit/page-data?utm_source=chatgpt.com 'Loading data / Page data • Svelte Tutorial'
[11]: https://svelte.dev/tutorial/kit/universal-load-functions?utm_source=chatgpt.com 'Advanced loading / Universal load functions • Svelte Tutorial'
[12]: https://svelte.dev/docs/svelte/%24state?utm_source=chatgpt.com '$state • Svelte Docs'
[13]: https://svelte.dev/docs/svelte/%24derived?utm_source=chatgpt.com '$derived • Svelte Docs'
[14]: https://svelte.dev/docs/svelte/%24effect?utm_source=chatgpt.com '$effect • Svelte Docs'
[15]: https://svelte.dev/tutorial/kit/custom-dependencies?utm_source=chatgpt.com 'Advanced loading / Custom dependencies • Svelte Tutorial'
[16]: https://svelte.dev/docs/kit/%24app-navigation?utm_source=chatgpt.com '$app/navigation • SvelteKit Docs'
[17]: https://svelte.dev/docs/kit/form-actions?utm_source=chatgpt.com 'Form actions • SvelteKit Docs'
[18]: https://svelte.dev/docs/kit/errors?utm_source=chatgpt.com 'Errors • SvelteKit Docs'
[19]: https://svelte.dev/tutorial/kit/redirects?utm_source=chatgpt.com 'Errors and redirects / Redirects • Svelte Tutorial'
[20]: https://svelte.dev/tutorial/kit/error-pages?utm_source=chatgpt.com 'Errors and redirects / Error pages • Svelte Tutorial'
[21]: https://svelte.dev/docs/kit/state-management?utm_source=chatgpt.com 'State management • SvelteKit Docs'
