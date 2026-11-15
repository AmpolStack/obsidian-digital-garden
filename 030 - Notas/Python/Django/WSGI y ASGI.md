---
status: seed
tags:
  - stack/backend
  - type/concept
created: 2026-10-03
updated: 2026-10-03
---

En la [[030 - Notas/Python/Django/Estructura]] de [[django]] algo bastante importante es la elección de la interfaz de servidor de aplicación, entendiendo que las diferencias entre cada uno corresponden al soporte de ciertas técnicas y estándares.

- **WSGI:** Estándar de facto pero ya está un poco anticuado, permite comunicación clásica por medio de HTTP 1.1 y no soporta asincronía.
- **ASGI:** Aproximación más moderna adecuado para HTTP 1.1 y HTTP 2.0, *Web Sockets*, *Web Hooks* y soporta asincronía.