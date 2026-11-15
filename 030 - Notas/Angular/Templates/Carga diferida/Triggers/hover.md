---
status: seed
tags:
  - stack/frontend
  - type/concept
created: 2025-05-31
updated: 2026-04-06
---

Esta instancia se dispara cuando se ejecuta el evento  `hover` o `focus` en el componente especificado:

**Si no se especifica un componente**, se va disparar siempre que la interacción se dé con el [[@placeholder]] .
En este caso es obligatorio el `@placeholder`:

```html
@defer (on hover) {
  <large-cmp />
} @placeholder {
  <div>Large component placeholder</div>
}
```

**SI sí se especifica un componente**, este se dispara cuando se interactúe con el componente especificado:
```html
<div #greeting>Hello!</div>
@defer (on hover(greeting)) {
  <greetings-cmp />
}
```




