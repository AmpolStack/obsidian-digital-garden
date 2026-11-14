---
estado: seed
tags:
  - stack/frontend
  - type/concept
created: 2025-05-31
updated: 2026-04-06
---

 Define el contenido que se muestra mientras la dependencia no sea disparada (Util para mantener un aspect-ratio temporal en la pagina, o para indicar al usuario que la dependencia no ha sido cargada).

```html
@defer {
  <large-component />
} @placeholder {
  <p>Placeholder content</p>
}
```
 
La instancia `@placeholder` recibe un parámetro opcional llamado `minimun`, el cual define el tiempo mínimo en el que la definición se debe ejecutar **obligatoriamente**, con la finalidad de evitar parpadeos:

```html
@defer {
  <large-component />
} @placeholder (minimum 500ms) {
  <p>Placeholder content</p>
}
```
