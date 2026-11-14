---
estado: seed
tags:
  - stack/frontend
  - type/concept
created: 2025-05-31
updated: 2026-04-06
---

Carga el contenido y los recursos cuando se interactúa con el componente especificado, con lo eventos `click` y `keydown`.

**Si no se especifica un componente**, se va disparar siempre que la interacción se dé con el [[@placeholder]] .
En este caso es obligatorio el `@placeholder`:

```html
@defer (on interaction) {
  <large-cmp />
} @placeholder {
  <div>Large component placeholder</div>
}
```

**SI sí se especifica un componente**, este se dispara cuando se interactúe con el componente especificado:
```html
<div #greeting>Hello!</div>
@defer (on interaction(greeting)) {
  <greetings-cmp />
}
```



