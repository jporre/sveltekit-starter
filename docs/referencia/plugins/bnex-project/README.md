# BNEX Project Plugin

Plugin de Claude Code para proyectos BNEX que implementan el paradigma de **SvelteKit Remote Functions**.

## Contenido

### Skills

| Skill              | Descripción                                                   |
| ------------------ | ------------------------------------------------------------- |
| `remote-functions` | Paradigma query/form, validación Valibot, autorización        |
| `ui-stack`         | Tailwind v4, shadcn-svelte, iconos, animaciones, gráficos     |
| `state-management` | $state, $derived, Context API, URL state, Snapshots           |
| `security`         | Modelo de permisos verbo:sustantivo, patrón getLocals         |
| `planning`         | Proceso de planificación, checklists, testing, versionamiento |

### Commands

| Comando                      | Descripción                                   |
| ---------------------------- | --------------------------------------------- |
| `/bnex-project:verify`       | Checklist de verificación final               |
| `/bnex-project:feature-spec` | Genera plantilla de especificación de feature |

### Agents

| Agente            | Descripción                                             |
| ----------------- | ------------------------------------------------------- |
| `feature-planner` | Guía el proceso de planificación de features en 3 fases |

## Uso

El plugin se activa automáticamente cuando se trabaja en proyectos BNEX.
Las skills se cargan según el contexto de la tarea.

### Activar manualmente una skill

Pregunta sobre Remote Functions, UI, Estado, Seguridad o Planificación y la skill correspondiente se cargará.

### Usar comandos

```
/bnex-project:verify
/bnex-project:feature-spec
```

## Stack Soportado

- **SvelteKit** ^2.48.4+ con Remote Functions experimentales
- **Svelte** ^5.43.3+ con async components
- **Tailwind CSS** v4
- **shadcn-svelte** componentes
- **Valibot** ^1.1.0 validación
- **Better Auth** autenticación
- **Drizzle ORM** base de datos

## Requisitos de Configuración

```javascript
// svelte.config.js
export default {
  kit: {
    experimental: {
      remoteFunctions: true,
    },
  },
  compilerOptions: {
    experimental: {
      async: true,
    },
  },
}
```
