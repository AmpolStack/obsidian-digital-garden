---
status: seed
tags:
  - stack/backend
  - type/moc
created: 2026-10-04
updated: 2026-10-05
---

## Fase 4: Django REST Framework

### Qué es DRF

Django REST Framework es una librería construida sobre Django que convierte tu proyecto en una API REST. No reemplaza a Django; lo **extiende**. Todo lo que sabes de Django (modelos, ORM, URLs, middleware, auth) sigue aplicando. DRF añade una capa para manejar JSON, validación de input, serialización de output, autenticación por token/JWT, paginación, filtros, y todo lo que una API necesita.

La filosofía es la misma que Django: **convención sobre configuración**, capas que puedes usar o no según necesites, y una curva de "empezar simple, crecer con la librería".

### Instalación

```bash
pip install djangorestframework
```

Añades a `INSTALLED_APPS`:

```python
INSTALLED_APPS = [
    ...
    "rest_framework",
]
```

Opcionalmente, configuras DRF globalmente en `settings.py`:

```python
REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": [
        "rest_framework.authentication.SessionAuthentication",
    ],
    "DEFAULT_PERMISSION_CLASSES": [
        "rest_framework.permissions.IsAuthenticated",
    ],
    "DEFAULT_PAGINATION_CLASS": "rest_framework.pagination.PageNumberPagination",
    "PAGE_SIZE": 20,
}
```

Ese diccionario define los defaults globales. Cada vista puede sobreescribirlos. Lo iremos llenando a medida que avancemos.

Opcionalmente, añades las URLs del Browsable API (útil en desarrollo para ver la API en el navegador con formularios):

```python
urlpatterns = [
    ...
    path("api-auth/", include("rest_framework.urls")),
]
```

### El lifecycle de DRF

Aquí está la diferencia clave con Django clásico. En Django, el pipeline era: middleware → URL resolver → `View.dispatch` → método `get`/`post` → `HttpResponse`.

En DRF, se inserta una capa entre el dispatch y tu método:

```
Middleware de Django
   ↓
URL resolver
   ↓
APIView.dispatch
   ↓
initialize_request()      → envuelve HttpRequest en DRF Request
   ↓
initial():
   ├── perform_authentication()   → autentica (sesión, token, JWT, ...)
   ├── check_permissions()        → verifica permisos
   └── check_throttles()          → verifica rate limiting
   ↓
Tu método (get, post, put, ...)
   ↓
finalize_response()       → envuelve tu Response en HttpResponse
   ↓
Middleware de Django (vuelta)
```

Diferencias concretas con Django clásico:

- `request` **no es `HttpRequest`**, es `rest_framework.request.Request`, que envuelve al de Django. Tiene `request.data` (body parseado, sea JSON, form, multipart, XML) y `request.query_params` (los query params).
- `response` **no es `HttpResponse`**, es `rest_framework.response.Response`, que se renderiza al final según el renderer.
- La autenticación, permisos y throttling son **clases configurables** por vista, no decoradores.
- El output se negocia según el header `Accept`: JSON, HTML (Browsable API), XML, etc.

> ***Django Rest Framework*** o [[DRF]] es una extensión de [[django]] pensada específicamente para crear APIs Rest en la plataforma, su implementación implica adherirse a una serie de patrones que esta provee, como lo son:  [[FBV]] y [[CBV]]


