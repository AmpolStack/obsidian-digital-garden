---
status: seed
tags:
  - stack/frontend
  - type/concept
created: 2025-05-31
updated: 2026-04-06
---

Define una clausula que se dispara cuando una expresión ***Booleana*** es igual a `true`.

Se expresa con la palabra reservada `when`:
```html
@defer (when condition) {
  <large-cmp />
} @placeholder {
  <div>Large component placeholder</div>
}
```
