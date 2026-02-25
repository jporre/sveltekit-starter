---
name: UI Stack
description: Use when working with UI components, styling, layouts, or visualizations in BNEX projects. Covers Tailwind CSS v4, shadcn-svelte components, Lucide icons, Svelte transitions/animations, and charts.
allowed-tools: Read, Write, Edit, Glob
---

# Stack de UI BNEX

Esta skill proporciona el conocimiento del stack de UI para proyectos BNEX: Tailwind CSS v4, shadcn-svelte, iconos, animaciones y gráficos. Se activa cuando el usuario trabaja con estilos, componentes UI, layouts, o visualizaciones.

## Tecnologías

- **Tailwind CSS v4** — Estilos utilitarios
- **shadcn-svelte** — Componentes base
- **layout.css** — Variables y tema centralizado

## Principios de Diseño

```
✓ Ordenado
✓ Minimalista
✓ Responsivo
✗ NO estilos especiales en componentes shadcn
✗ NO colores hardcodeados
✗ NO tamaños arbitrarios
```

## Estructura de Estilos

```
src/routes/
└── layout.css              ← TODO el tema centralizado aquí

src/lib/components/
└── ui/                     ← Componentes shadcn-svelte (NO modificar estilos)
```

## Variables de Tema (layout.css)

```css
:root {
  --radius: 0.625rem;
  --background: oklch(1 0 0);
  --foreground: oklch(0.129 0.042 264.695);
  --primary: oklch(0.208 0.042 265.755);
  --secondary: oklch(0.968 0.007 247.896);
  --muted: oklch(0.968 0.007 247.896);
  --accent: oklch(0.968 0.007 247.896);
  --destructive: oklch(0.577 0.245 27.325);
  --border: oklch(0.929 0.013 255.508);
  --input: oklch(0.929 0.013 255.508);
  --ring: oklch(0.704 0.04 256.788);
}

.dark {
  /* Mismas variables con valores para modo oscuro */
}
```

## Uso de Colores

```svelte
<!-- ✓ CORRECTO: usar clases de Tailwind con variables del tema -->
<div class="bg-background text-foreground">
<div class="bg-primary text-primary-foreground">
<div class="bg-muted text-muted-foreground">
<div class="border-border">
<button class="bg-destructive">

<!-- ✗ INCORRECTO: colores hardcodeados -->
<div class="bg-blue-500">
<div class="bg-[#ff0000]">
<div style="background: red;">
```

## Layout Responsivo

```svelte
<!-- Breakpoints estándar -->
<div class="px-4 md:px-6 lg:px-8">
<div class="flex flex-col md:flex-row">
<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">

<!-- Container queries (@container) -->
<div class="@container/main">
  <div class="@md/main:flex-row">
```

## Espaciado con Variables CSS

```svelte
<div style="--sidebar-width: calc(var(--spacing) * 72);">
<div style="--header-height: calc(var(--spacing) * 12);">
```

## Estructura de Página Dashboard

```svelte
<script lang="ts">
import * as Sidebar from '$lib/components/ui/sidebar/index.js'
import AppSidebar from '$lib/components/app-sidebar.svelte'
import SiteHeader from '$lib/components/site-header.svelte'
</script>

<Sidebar.Provider style="--sidebar-width: calc(var(--spacing) * 72); --header-height: calc(var(--spacing) * 12);">
  <AppSidebar variant="inset" />
  <Sidebar.Inset>
    <SiteHeader />
    <div class="flex flex-1 flex-col">
      <div class="@container/main flex flex-1 flex-col gap-2">
        <div class="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
          <!-- Contenido aquí -->
        </div>
      </div>
    </div>
  </Sidebar.Inset>
</Sidebar.Provider>
```

## Componentes shadcn-svelte Disponibles

| Componente    | Uso                                      |
| ------------- | ---------------------------------------- |
| button        | Botones                                  |
| card          | Tarjetas (Card, CardHeader, CardContent) |
| input         | Inputs de texto                          |
| label         | Labels para forms                        |
| checkbox      | Checkboxes                               |
| select        | Selects/dropdowns                        |
| table         | Tablas                                   |
| data-table    | Tablas con sorting/filtering             |
| tabs          | Tabs de navegación                       |
| sidebar       | Sidebar completo                         |
| sheet         | Paneles laterales                        |
| drawer        | Drawers móviles                          |
| dropdown-menu | Menús desplegables                       |
| tooltip       | Tooltips                                 |
| separator     | Separadores                              |
| skeleton      | Loading skeletons                        |
| chart         | Charts (con chart-style)                 |
| toggle        | Toggle buttons                           |

## Reglas de Uso de Componentes

```
✓ Importar desde $lib/components/ui/[componente]
✓ Usar las props definidas por el componente
✓ Componer componentes para crear layouts

✗ NO agregar estilos inline a componentes shadcn
✗ NO crear variantes custom de componentes
✗ NO modificar archivos en ui/
```

## Iconos

### Lucide (Principal)

Siempre importar iconos **individualmente**:

```typescript
// ✓ CORRECTO: import directo del icono
import CircleAlert from '@lucide/svelte/icons/circle-alert'
import ChevronDown from '@lucide/svelte/icons/chevron-down'
import Settings from '@lucide/svelte/icons/settings'

// ✗ INCORRECTO: import general (más lento)
import {CircleAlert, ChevronDown} from 'lucide-svelte'
```

### Tamaños de Iconos

```svelte
<Icon class="size-4" />
<!-- 16px - botones pequeños, inline -->
<Icon class="size-5" />
<!-- 20px - botones normales -->
<Icon class="size-6" />
<!-- 24px - headers, destacados -->

<!-- Con color del tema -->
<Icon class="text-muted-foreground size-4" />
<Icon class="text-primary size-5" />
```

### Iconos Comunes

```typescript
// Navegación
import ChevronDown from '@lucide/svelte/icons/chevron-down'
import ChevronRight from '@lucide/svelte/icons/chevron-right'
import Menu from '@lucide/svelte/icons/menu'
import X from '@lucide/svelte/icons/x'

// Acciones
import Plus from '@lucide/svelte/icons/plus'
import Pencil from '@lucide/svelte/icons/pencil'
import Trash2 from '@lucide/svelte/icons/trash-2'
import Save from '@lucide/svelte/icons/save'

// Estados
import Check from '@lucide/svelte/icons/check'
import CircleAlert from '@lucide/svelte/icons/circle-alert'
import Info from '@lucide/svelte/icons/info'
import Loader2 from '@lucide/svelte/icons/loader-2'

// Usuario
import User from '@lucide/svelte/icons/user'
import Settings from '@lucide/svelte/icons/settings'
import LogOut from '@lucide/svelte/icons/log-out'
```

## Animaciones y Transiciones

### Transiciones (svelte/transition)

```svelte
<script>
import {fade, fly, slide} from 'svelte/transition'
import {quintOut} from 'svelte/easing'
</script>

{#if visible}
  <div transition:fade={{duration: 200}}>Contenido</div>
{/if}

{#if visible}
  <div transition:fly={{y: 20, duration: 300, easing: quintOut}}>Contenido</div>
{/if}

{#if expanded}
  <div transition:slide={{duration: 200}}>Contenido expandible</div>
{/if}
```

### Animaciones de Lista

```svelte
<script>
import {flip} from 'svelte/animate'
import {quintOut} from 'svelte/easing'
</script>

{#each items as item (item.id)}
  <div animate:flip={{duration: 300, easing: quintOut}}>
    {item.name}
  </div>
{/each}
```

### Motion

```svelte
<script>
import {tweened, spring} from 'svelte/motion'
import {cubicOut} from 'svelte/easing'

const progress = tweened(0, {duration: 400, easing: cubicOut})
const coords = spring({x: 0, y: 0}, {stiffness: 0.1, damping: 0.5})
</script>
```

### Convenciones de Duración

| Tipo                               | Duración  |
| ---------------------------------- | --------- |
| Micro-interacciones (hover, focus) | 100-150ms |
| Transiciones UI (fade, slide)      | 200-300ms |
| Animaciones complejas (fly, flip)  | 300-400ms |
| Efectos dramáticos (modales)       | 400-500ms |

## Gráficos

### shadcn-svelte Charts (Gráficos Simples)

```svelte
<script>
import * as Chart from '$lib/components/ui/chart/index.js'
</script>

<Chart.Container>
  <!-- Area, Bar, Line charts básicos -->
</Chart.Container>
```

Usar para: Line charts, Bar charts, Area charts, Pie charts básicos

### D3.js (Gráficos Complejos)

```svelte
<script>
import * as d3 from 'd3'
import {onMount} from 'svelte'

let svg: SVGSVGElement

onMount(() => {
  const chart = d3.select(svg)
  // Lógica D3...
})
</script>

<svg bind:this={svg} class="h-64 w-full"></svg>
```

Usar para: Visualizaciones custom, mapas, grafos de red, treemaps, sankey diagrams

## Referencia

Ver implementación completa en: `src/routes/dashboard-01/+page.svelte`
