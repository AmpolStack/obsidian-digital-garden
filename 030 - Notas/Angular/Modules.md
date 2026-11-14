---
estado: seed
tags:
  - stack/frontend
  - type/concept
created: 2026-08-14
updated: 2026-08-14
---

# Modules

En [[Angular]], un *NgModule* agrupa componentes, directivas, pipes y services relacionados, y define sus dependencias.

```ts
@NgModule({
  declarations: [UserCardComponent],
  imports: [CommonModule],
  exports: [UserCardComponent],
})
export class UserModule { }
```

## Desde Angular v19
- La tendencia es usar componentes **standalone** (con `imports` directos) sin `NgModule` declarativo.
- Ver [[Components]] para la sintaxis standalone.

## Relacionado
- [[Services]] y [[Directives]] también se organizaban por módulos.
- Ver [[Components Composition]].
