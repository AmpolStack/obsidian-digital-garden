---
estado: seed
tags:
  - stack/backend
  - type/concept
created: 2026-10-04
updated: 2026-10-04
---

***Function By View*** es una técnica que permite almacenar rutas de acuerdo a funciones independientes, la sintaxis es la siguiente:
```python
from django.http import HttpResponse, JsonResponse

def saludo(request):
    return HttpResponse("hola")

def info(request):
    return JsonResponse({"status": "ok"})
```
> Requiere siempre recibir un `HttpRequest` y devolver un `HttpResponse` o variantes

**Reglas**
- Primer parámetro: `request` (obligatorio).
- Devuelve siempre un `HttpResponse` o subclase.
- Si no devuelves un response, Django lanza error.
- Puedes recibir parámetros de la URL como argumentos adicionales.
```python
def detalle(request, slug):
    return HttpResponse(f"Artículo: {slug}")
```

### Decoradores comunes en FBV


```python

from django.views.decorators.http import require_http_methods, require_GET, require_POST
from django.contrib.auth.decorators import login_required, permission_required
from django.views.decorators.csrf import csrf_exempt

@require_GET
def solo_get(request):
    ...
    
@require_POST
def solo_post(request):
    ...
    
@require_http_methods(["GET", "POST"])
def get_o_post(request):
    ...
    
@login_required
def privada(request):
    ...
    
@permission_required("blog.add_articulo")
def crear(request):
    ...
    
@csrf_exempt
def webhook(request):
    ...   # desactiva la validación CSRF (útil para APIs externas)
    
```

- `require_*`: restringe métodos HTTP.
- `login_required`: redirige a login si no está autenticado.
- `permission_required`: exige un permiso.
- `csrf_exempt`: desactiva CSRF (necesario para APIs externas que no envían token CSRF).
### Cuándo usar FBV
- Vistas simples.
- Lógica muy específica.
- Webhooks y endpoints con flujo particular.
- Cuando el CBV no aporta nada.