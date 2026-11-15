---
status: seed
tags:
  - stack/frontend
  - type/concept
created: 2025-05-31
updated: 2026-04-06
---

Se dispara e inicia a cargar el contenido diferido una vez el tiempo especificado pase:

```html
@defer (on timer(500ms)) {
  <large-cmp />
} @placeholder {
  <div>Large component placeholder</div>
}
```

> El parámetro de duración solo puede especificarse en `ms` o `s`

