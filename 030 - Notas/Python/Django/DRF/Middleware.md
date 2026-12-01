---
status: seed
tags:
  - stack/backend
  - type/concept
created: 2026-10-04
updated: 2026-10-04
---

En [[django]] y en general en las app web, un middleware es una capa que envuelve el ciclo request/response. Se ejecuta en orden de arriba hacia abajo en el request, y de abajo hacia arriba en el response.
### Estructura
```python
class MiMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response
    def __call__(self, request):
        # Antes de la vista
        print("request entrante")
        response = self.get_response(request)
        # Después de la vista
        print("response saliente")
        return response
```

- `__init__` recibe `get_response` (el siguiente middleware o la vista).
- `__call__` envuelve el procesamiento.
- `get_response(request)` ejecuta el resto del pipeline y devuelve el response.
### Registro
```python
MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
    "mi_app.middleware.MiMiddleware",   # el tuyo
]
```

El orden importa. Y se ordenan de arriba a bajo, por ejemplo: `AuthenticationMiddleware` debe ir después de `SessionMiddleware` (necesita sesión para obtener el usuario).

### Middleware por función (Django moderno)
Desde Django 3.1 puedes escribir middleware como funciones:
```python
def mi_middleware(get_response):
    def middleware(request):
        # Antes
        response = get_response(request)
        # Después
        return response
    return middleware
```

### Casos de uso típicos
- Logging de requests.
- Añadir headers a todas las respuestas.
- Medir tiempo de ejecución.
- Autenticación custom.
- CORS (con `django-cors-headers`).
- Detectar mantenimiento.

### [[030 - Notas/Python/Django/DRF/Middleware]] vs [[Decoradores]]
- **Decorador**: aplica a una vista específica.
- **Middleware**: aplica a todas las vistas del proyecto.

### `process_view`, `process_exception`, `process_template_response`
Los middlewares clásicos (basados en clase) pueden definir:
- `process_view(request, view_func, view_args, view_kwargs)`: se ejecuta antes de la vista.
- `process_exception(request, exception)`: si la vista lanza excepción.
- `process_template_response(request, response)`: si el response tiene `.render()`.

En Django moderno se usan menos, pero siguen disponibles.

### Cuándo escribir uno
- Necesitas lógica que aplica a **todos** los requests.
- Quieres interceptar el ciclo antes o después de la vista.
- No puedes resolverlo con decoradores.