---
status: seed
tags:
  - stack/frontend
  - type/concept
created: 2025-05-31
updated: 2026-04-06
---

El el [[Trigger]] registrado por defecto en los diferidos.

Esta instancia se asegura de que el servidor del cliente termine de descargar todos los recursos, para en última instancia empezar a cargar el diferido, por lo que se puede decir que en este tipo de [[Trigger]] los recursos se cargan siempre de últimos.

```html
<!-- @defer (on idle) -->
@defer {
  <large-cmp />
} @placeholder {
  <div>Large component placeholder</div>
}
```
