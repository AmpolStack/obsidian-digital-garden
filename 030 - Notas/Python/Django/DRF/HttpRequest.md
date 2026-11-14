---
estado: seed
tags:
  - stack/backend
  - type/concept
created: 2026-10-04
updated: 2026-10-04
---

El objeto `HttpResponse` es la base para los objetos de respuesta en [[django]], en este caso a diferencia de otros frameworks los objetos representan directamente el tipo de respuesta, se tienen las siguientes principales:
### `HttpResponse` y subclases
- `HttpResponse(content)`: respuesta de texto.
- `JsonResponse(data)`: serializa a JSON. `JsonResponse(data, safe=False)` para listas.
- `HttpResponseRedirect(url)`: redirección 302.
- `HttpResponseNotFound`, `HttpResponseForbidden`, `HttpResponseBadRequest`, etc.
- `HttpResponse(status=204)`: para respuestas sin contenido.