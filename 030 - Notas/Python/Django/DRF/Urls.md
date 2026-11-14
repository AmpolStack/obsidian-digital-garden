---
estado: seed
tags:
  - stack/backend
  - type/concept
created: 2026-10-04
updated: 2026-10-04
---

[[django]] resuelve URLs con un árbol de patrones.

### `urls.py` raíz

```python
from django.contrib import admin
from django.urls import path, include
urlpatterns = [
    path("admin/", admin.site.urls),
    path("blog/", include("blog.urls")),
]
```

### `urls.py` de una app

```python
from django.urls import path
from . import views
app_name = "blog"
urlpatterns = [
    path("", views.lista, name="lista"),
    path("<int:pk>/", views.detalle, name="detalle"),
    path("<slug:slug>/", views.detalle_slug, name="detalle_slug"),
]
```

### `path()` vs `re_path()`

`path()` usa **convertidores de tipo**:

- `<int:pk>`: entero.
- `<slug:slug>`: slug (letras, números, guiones).
- `<uuid:id>`: UUID.
- `<str:nombre>`: string sin `/`.
- `<path:ruta>`: string con `/`.

`re_path()` usa regex:

```python
from django.urls import re_path
re_path(r"^articulos/(?P<year>[0-9]{4})/$", views.por_year)
```
Usa `path()` siempre que puedas. `re_path()` solo cuando necesites regex.

### `include()`

Delega en otro módulo de URLs. Se usa para separar por app:

```python
path("blog/", include("blog.urls"))
```

También puedes incluir con namespace:
```python
path("blog/", include(("blog.urls", "blog"), namespace="blog"))
```
### Namespaces

`app_name = "blog"` en `blog/urls.py` define un namespace. Se usa así:

```python
from django.urls import reverse
reverse("blog:detalle", kwargs={"pk": 1})   # "/blog/1/"

# En templates
{% url 'blog:detalle' pk=1 %}
```

Regla: **nunca hardcodees URLs**. Usa `reverse()` o `{% url %}`.

### `reverse()` y `reverse_lazy()`


```python
from django.urls import reverse

url = reverse("blog:detalle", kwargs={"pk": 1})
url = reverse("blog:lista")

# Con query params
url = reverse("blog:lista") + "?page=2"
```

`reverse_lazy` es una versión diferida (útil en class attributes, donde `reverse()` se ejecuta antes de que las URLs estén cargadas):


```python
from django.urls import reverse_lazy

class MiVista(CreateView):
    success_url = reverse_lazy("blog:lista")
```

### `APPEND_SLASH`

Django por defecto añade una barra final si la URL no la tiene y la ruta con barra existe. Se controla con `APPEND_SLASH` en settings. Es útil en HTML, pero en APIs suele ser más limpio desactivarlo o normalizarlo. DRF maneja esto con su propio router.

### `ROOT_URLCONF`

En settings apunta al módulo raíz:

```python
ROOT_URLCONF = "configuracion.urls"
```
### Errores personalizados

```python
handler404 = "mi_app.views.mi_404"
handler500 = "mi_app.views.mi_500"
handler403 = "mi_app.views.mi_403"
handler400 = "mi_app.views.mi_400"
```

En `urls.py` raíz. Las vistas reciben `(request, exception)`.