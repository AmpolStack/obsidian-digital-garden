---
estado: seed
tags:
  - stack/frontend
  - type/concept
created: 2025-05-31
updated: 2026-04-06
---

Define el contenido a mostrar si las dependencias lazy no pudieron ser cargadas, por falda de conexión o similares.

```html
@defer {
  <large-component />
} @error {
  <p>Error fetching the content, check the connection</p>
}
```