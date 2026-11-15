---
status: seed
tags:
  - stack/frontend
  - type/concept
created: 2025-05-31
updated: 2026-04-06
---

Define lo que va mostrarse mientras cargan las dependencias (luego de que el  [[Trigger]] se ejecute), y luego de que se ejecute la instancia [[@placeholder]] (si existe).

```html
@defer {
  <large-component />
} @loading {
  <img alt="loading..." src="loading.gif" />
}
```

Así mismo, `@loading` recibe 2 parámetros:
- `after` : Define que debe esperar para mostrar el contenido diferido.
- `minimum` : Define el tiempo mínimo que debe ejecutarse esta instancia.
```html
@defer {
  <large-component />
} @loading (after 100ms; minimum 1s) {
  <img alt="loading..." src="loading.gif" />
}
```
