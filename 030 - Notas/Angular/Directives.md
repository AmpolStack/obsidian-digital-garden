---
status: seed
tags:
  - stack/frontend
  - type/concept
created: 2026-08-14
updated: 2026-08-14
---

# Directives

En [[Angular]], las *directivas* extienden el comportamiento del DOM o de los componentes en la plantilla.

## Tipos
- **De atributo**: cambian apariencia/comportamiento de un elemento (`ngClass`, `ngStyle`, directivas personalizadas).
- **Estructurales**: cambian el DOM (`*ngIf`, `*ngFor` — hoy `@if` / `@for`, ver Operaciones Lógicas).

## Directiva personalizada
```ts
@Directive({ selector: '[appHighlight]' })
export class HighlightDirective { ... }
```

## Relacionado
- [[Components]] — la directiva actúa sobre su plantilla.
- [[Bindings]] — dónde se usan en la vista.
