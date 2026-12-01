---
status: seed
tags:
  - stack/backend
  - type/concept
created: 2026-10-04
updated: 2026-10-05
---

Se entiende que el [[030 - Notas/Python/Django/DRF/Middleware]] actúa de forma global, para toda la aplicación.
El [[Mixin]] en cambio apunta solo a la clase donde se hereda.
Y los [[Decoradores]] apuntan a las funciones donde es necesario ejecutar una funcionalidad.

Esas son las reglas fundamentales, sin embargo sobre los [[Decoradores]] hay que tener un aspecto en cuenta, y es que dentro de las [[Vistas]] es necesario usar una instrucción especifica, esta es la siguiente:

Correcto. `method_decorator` solo es necesario cuando aplicas un decorador de función a un **método de una clase**. Fuera de ese contexto, usas el decorador directamente.

## Cuándo NO necesitas `method_decorator`

- **FBV (función suelta):**
```python
from django.contrib.auth.decorators import login_required
@login_required
def mi_vista(request):
    ...
```

El decorador recibe `request` como primer argumento. Funciona directo. No necesitas `method_decorator`.

- **Funciones utilitarias:**

```python

from django.contrib.auth.decorators import login_required
@login_required
def mi_funcion(request, otro_param):
    ...
```
Igual. El decorador está diseñado para funciones con `(request, ...)`. Funciona sin intermediarios.

- **Funciones fuera de Django (sin request):**

```python
from functools import lru_cache
@lru_cache(maxsize=128)
def calcular_algo(x):
    ...
```

Decoradores estándar de Python. Sin relación con Django. Funcionan directo.
## Cuándo SÍ necesitas `method_decorator`

Solo cuando el decorador se aplica a un **método de clase** (CBV de Django, CBV de DRF, o cualquier clase):
```python

class MiVista(View):
    @method_decorator(login_required)
    def get(self, request):
        ...
```

Aquí el método tiene firma `(self, request)`. El decorador `login_required` espera `(request)`. `method_decorator` adapta la firma para que el decorador reciba el `request` correcto.

## La regla

| Contexto                       | ¿`method_decorator`? |
| ------------------------------ | -------------------- |
| Función suelta (FBV)           | No                   |
| Método de clase (CBV)          | Sí                   |
| Función utilitaria sin request | No                   |
| Método de una clase DRF        | Sí                   |
| Callback, signal handler       | No                   |

## Por qué la diferencia

Los decoradores de Django como `login_required` están escritos así:
```python

def login_required(view_func):
    def wrapper(request, *args, **kwargs):
        if not request.user.is_authenticated:
            return redirect(...)
        return view_func(request, *args, **kwargs)
    return wrapper
```

`wrapper` asume que el primer argumento es `request`. Si lo aplicas a un método `(self, request)`, el `wrapper` recibe `self` como "request" y falla.

`method_decorator` reescribe el wrapper para que funcione con `(self, request)`:

```python
def method_decorator(decorator, name=""):
    def _dec(obj):
        # adapta el decorador para que funcione con métodos
        ...
    return _dec
```

Es puro pegamento. No añade funcionalidad nueva, solo adapta firmas.
## Resumen

- `method_decorator` solo se necesita para aplicar decoradores de función a **métodos de clase**.
- En funciones sueltas (FBV, utilitarias, callbacks), usas el decorador directamente.
- La razón es que los decoradores de Django esperan `(request)` y los métodos tienen `(self, request)`.
- Fuera de las CBV, no hay `self`, así que no hay problema.