---
estado: semilla
tags:
- stack/frontend
- tipo/concepto
created: 2025-05-31
updated: 2026-04-06
---

Disparador particular, este inicia la carga de los recursos cómo en cualquier otro componente, pero sin embargo, no muestra el contenido diferido hasta que todos sus recursos terminen de descargar.

Por lo cual es útil para evitar que por ejemplo: "Un botón carga el CSS pero no es interactivo porque no cargó el JS o viceversa".

Permitiendo así lanzar los elementos cuando se asegure totalmente que estos se van a mostrar en su 100%.

```html
@defer (on immediate) {
  <large-cmp />
} @placeholder {
  <div>Large component placeholder</div>
}
```
