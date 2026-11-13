---
estado: semilla
tags:
- stack/backend
- tipo/concepto
created: 2026-10-05
updated: 2026-10-05
---

## Bloque 5: Request/response lifecycle completo

Repaso del pipeline con todo integrado:
```text

Cliente HTTP
   ↓
Servidor WSGI/ASGI (gunicorn, uvicorn, runserver)
   ↓
WSGIHandler / ASGIHandler
   ↓
MIDDLEWARE 1 → middleware 2 → ... → middleware N
   ↓
URL resolver (ROOT_URLCONF → include → app urls)
   ↓
View (FBV o CBV.dispatch)
   ↓
MIDDLEWARE N → ... → middleware 2 → middleware 1
   ↓
Response
   ↓
Cliente HTTP
```

En el camino de ida, cada middleware puede:
- Modificar el request.
- Cortocircuitar y devolver un response sin llegar a la vista.

En el camino de vuelta, cada middleware puede:
- Modificar el response.
- Añadir headers.
- Registrar logs.

Si la vista lanza excepción, Django la propaga por los middlewares (que pueden capturarla) y si nadie la maneja, devuelve 500.