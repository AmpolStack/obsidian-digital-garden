---
estado: semilla
tags:
- stack/backend
- tipo/concepto
created: 2026-10-07
updated: 2026-10-07
---

Vamos con paginación, filtros y throttling. Los tres se configuran de forma declarativa en la vista.

## Paginación

### Por qué paginar

Sin paginación, un `GET /articulos/` con 100.000 registros devuelve todo en un JSON gigante. La paginación divide la respuesta en páginas.

### Configuración global

```python
REST_FRAMEWORK = {
    "DEFAULT_PAGINATION_CLASS": "rest_framework.pagination.PageNumberPagination",
    "PAGE_SIZE": 20,
}
```

Con eso, **todas** las vistas que devuelvan listas paginan automáticamente.

### Configuración por vista

```python
from rest_framework.pagination import PageNumberPagination

class ArticuloPagination(PageNumberPagination):
    page_size = 20
    page_size_query_param = "page_size"
    max_page_size = 100

class ArticuloViewSet(viewsets.ModelViewSet):
    queryset = Articulo.objects.all()
    serializer_class = ArticuloSerializer
    pagination_class = ArticuloPagination
```

### `PageNumberPagination`

Pagina por número de página.

```
GET /articulos/?page=2
```

Respuesta:

```json
{
  "count": 100,
  "next": "http://api/articulos/?page=3",
  "previous": "http://api/articulos/?page=1",
  "results": [...]
}
```

Parámetros configurables:

- **`page_size`**: tamaño por defecto.
- **`page_size_query_param`**: nombre del query param para que el cliente pida tamaño custom (`?page_size=50`).
- **`max_page_size`**: límite superior para `page_size`.
- **`page_query_param`**: nombre del query param de página (por defecto `page`).

### `LimitOffsetPagination`

Pagina por offset y límite.

```
GET /articulos/?limit=20&offset=40
```

Respuesta:

```json
{
  "count": 100,
  "next": "http://api/articulos/?limit=20&offset=60",
  "previous": "http://api/articulos/?limit=20&offset=20",
  "results": [...]
}
```

Parámetros: `default_limit`, `limit_query_param` (`limit`), `offset_query_param` (`offset`), `max_limit`.

Útil para tablas con scroll infinito.

### `CursorPagination`

Pagina por cursor opaco. No permite saltar a una página arbitraria, solo avanzar/retroceder.

```
GET /articulos/?cursor=cD0yMDI1LTA0LTAx
```

Respuesta:

```json
{
  "next": "http://api/articulos/?cursor=...",
  "previous": null,
  "results": [...]
}
```

**Ventajas**: más eficiente en tablas grandes, estable ante inserciones (no se descoloca si añaden registros entre páginas). **Desventajas**: no puedes saltar a `page=5`.

Requiere un campo de ordenamiento único:

```python
class ArticuloCursorPagination(CursorPagination):
    page_size = 20
    ordering = "-creado_en"   # debe ser único o combinación única
```

Útil para feeds y listas grandes.

### Cuál usar

- **`PageNumberPagination`**: el más común. Simple y suficiente para la mayoría de casos.
- **`LimitOffsetPagination`**: si el frontend necesita control fino del offset.
- **`CursorPagination`**: si tienes millones de registros o necesitas estabilidad ante inserciones.

### Desactivar paginación en una vista

```python
class MiVista(generics.ListAPIView):
    pagination_class = None
```

## Filtros

### Filtrado básico en `get_queryset`

Lo más simple: leer query params y filtrar a mano.

```python
class ArticuloViewSet(viewsets.ModelViewSet):
    serializer_class = ArticuloSerializer

    def get_queryset(self):
        qs = Articulo.objects.all()
        estado = self.request.query_params.get("estado")
        if estado:
            qs = qs.filter(estado=estado)
        autor = self.request.query_params.get("autor")
        if autor:
            qs = qs.filter(autor_id=autor)
        return qs
```

Funciona, pero es verboso y se repite.

### `DjangoFilterBackend` (django-filter)

Filtrado declarativo. Requiere `django-filter`:

```bash
pip install django-filter
```

Añadir a `INSTALLED_APPS`:

```python
INSTALLED_APPS = [
    ...
    "django_filters",
]
```

Configurar en la vista:

```python
from django_filters.rest_framework import DjangoFilterBackend

class ArticuloViewSet(viewsets.ModelViewSet):
    queryset = Articulo.objects.all()
    serializer_class = ArticuloSerializer
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ["estado", "autor"]
```

Con eso:

- `GET /articulos/?estado=publicado`
- `GET /articulos/?autor=3`
- `GET /articulos/?estado=publicado&autor=3`

### `FilterSet` custom

Para filtros más complejos:

```python
import django_filters
from .models import Articulo

class ArticuloFilter(django_filters.FilterSet):
    titulo = django_filters.CharFilter(lookup_expr="icontains")
    creado_desde = django_filters.DateFilter(field_name="creado_en", lookup_expr="gte")
    creado_hasta = django_filters.DateFilter(field_name="creado_en", lookup_expr="lte")
    visitas_min = django_filters.NumberFilter(field_name="visitas", lookup_expr="gte")

    class Meta:
        model = Articulo
        fields = ["estado", "autor"]

class ArticuloViewSet(viewsets.ModelViewSet):
    queryset = Articulo.objects.all()
    serializer_class = ArticuloSerializer
    filter_backends = [DjangoFilterBackend]
    filterset_class = ArticuloFilter
```

Con eso:

- `GET /articulos/?titulo=django`
- `GET /articulos/?creado_desde=2025-01-01&creado_hasta=2025-12-31`
- `GET /articulos/?visitas_min=100`

### `SearchFilter`

Búsqueda por texto en varios campos:

```python
from rest_framework.filters import SearchFilter

class ArticuloViewSet(viewsets.ModelViewSet):
    queryset = Articulo.objects.all()
    serializer_class = ArticuloSerializer
    filter_backends = [SearchFilter]
    search_fields = ["titulo", "contenido", "autor__nombre"]
```

`GET /articulos/?search=django` busca en `titulo`, `contenido` y `autor__nombre`.

Prefijos de lookup:

- `^titulo`: `startswith`.
- `=titulo`: `iexact`.
- `@titulo`: `search` (full-text en Postgres).
- `$titulo`: `regex`.
- `titulo`: `icontains` (default).

```python
search_fields = ["^titulo", "=autor__email", "contenido"]
```

### `OrderingFilter`

Ordenamiento por query param:

```python
from rest_framework.filters import OrderingFilter

class ArticuloViewSet(viewsets.ModelViewSet):
    queryset = Articulo.objects.all()
    serializer_class = ArticuloSerializer
    filter_backends = [OrderingFilter]
    ordering_fields = ["creado_en", "titulo", "visitas"]
    ordering = ["-creado_en"]   # default
```

`GET /articulos/?ordering=-creado_en,titulo` ordena por fecha descendente y luego por título.

El `-` prefija descendente.

### Combinar backends

```python
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter, OrderingFilter

class ArticuloViewSet(viewsets.ModelViewSet):
    queryset = Articulo.objects.all()
    serializer_class = ArticuloSerializer
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_fields = ["estado", "autor"]
    search_fields = ["titulo", "contenido"]
    ordering_fields = ["creado_en", "titulo"]
```

Con eso obtienes filtros, búsqueda y ordenamiento en la misma vista.

### Configuración global

```python
REST_FRAMEWORK = {
    "DEFAULT_FILTER_BACKENDS": [
        "django_filters.rest_framework.DjangoFilterBackend",
        "rest_framework.filters.SearchFilter",
        "rest_framework.filters.OrderingFilter",
    ],
}
```

### Filtrado de objetos relacionados

Con `django-filter` puedes filtrar por relaciones:

```python
class ArticuloFilter(django_filters.FilterSet):
    autor_nombre = django_filters.CharFilter(field_name="autor__nombre", lookup_expr="icontains")

    class Meta:
        model = Articulo
        fields = ["estado", "autor"]
```

## Throttling (rate limiting)

Limita cuántas peticiones puede hacer un cliente en un periodo.

### Throttles built-in

| Throttle | Qué limita |
|---|---|
| `AnonRateThrottle` | Por IP (usuarios anónimos) |
| `UserRateThrottle` | Por usuario autenticado |
| `ScopedRateThrottle` | Por scope definido en la vista |

### Configuración

```python
REST_FRAMEWORK = {
    "DEFAULT_THROTTLE_CLASSES": [
        "rest_framework.throttling.AnonRateThrottle",
        "rest_framework.throttling.UserRateThrottle",
    ],
    "DEFAULT_THROTTLE_RATES": {
        "anon": "100/day",
        "user": "1000/day",
    },
}
```

Formatos de tasa: `"100/day"`, `"10/hour"`, `"5/minute"`, `"1/second"`.

### Throttling por vista

```python
from rest_framework.throttling import UserRateThrottle

class MiVista(APIView):
    throttle_classes = [UserRateThrottle]
```

### `ScopedRateThrottle`

Permite tasas por vista con nombre:

```python
REST_FRAMEWORK = {
    "DEFAULT_THROTTLE_CLASSES": [
        "rest_framework.throttling.ScopedRateThrottle",
    ],
    "DEFAULT_THROTTLE_RATES": {
        "login": "5/minute",
        "registro": "3/hour",
        "busqueda": "30/minute",
    },
}

class LoginView(APIView):
    throttle_scope = "login"
    authentication_classes = []
    permission_classes = []

    def post(self, request):
        ...
```

Útil para endpoints sensibles (login, registro, recuperación de contraseña).

### Throttling custom

```python
from rest_framework.throttling import SimpleRateThrottle

class PorEmailThrottle(SimpleRateThrottle):
    scope = "email"

    def get_cache_key(self, request, view):
        email = request.data.get("email", "")
        return f"throttle_email_{email}"
```

### Almacenamiento del throttle

Por defecto usa la caché de Django (`CACHES`). En producción, configura Redis o Memcached:

```python
CACHES = {
    "default": {
        "BACKEND": "django.core.cache.backends.redis.RedisCache",
        "LOCATION": "redis://127.0.0.1:6379/1",
    }
}
```

Sin caché compartida, cada worker de gunicorn lleva su propio contador, y el throttling no funciona bien en producción.

### Respuesta al exceder

DRF responde **429 Too Many Requests** con header `Retry-After`.

## Ejemplo completo

```python
# views.py
from rest_framework import viewsets
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter, OrderingFilter
from rest_framework.throttling import UserRateThrottle
from .models import Articulo
from .serializers import ArticuloSerializer
from .filters import ArticuloFilter
from .pagination import ArticuloPagination

class ArticuloViewSet(viewsets.ModelViewSet):
    queryset = Articulo.objects.select_related("autor").all()
    serializer_class = ArticuloSerializer
    pagination_class = ArticuloPagination
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_class = ArticuloFilter
    search_fields = ["titulo", "contenido", "autor__nombre"]
    ordering_fields = ["creado_en", "titulo", "visitas"]
    ordering = ["-creado_en"]
    throttle_classes = [UserRateThrottle]
```

```python
# filters.py
import django_filters
from .models import Articulo

class ArticuloFilter(django_filters.FilterSet):
    titulo = django_filters.CharFilter(lookup_expr="icontains")
    creado_desde = django_filters.DateFilter(field_name="creado_en", lookup_expr="gte")

    class Meta:
        model = Articulo
        fields = ["estado", "autor"]
```

```python
# pagination.py
from rest_framework.pagination import PageNumberPagination

class ArticuloPagination(PageNumberPagination):
    page_size = 20
    page_size_query_param = "page_size"
    max_page_size = 100
```

Con eso:

- `GET /articulos/?page=2&page_size=50`
- `GET /articulos/?estado=publicado&autor=3`
- `GET /articulos/?search=django`
- `GET /articulos/?ordering=-creado_en`
- Todo combinado en una query.

## Resumen

- **Paginación**: `PageNumberPagination`, `LimitOffsetPagination`, `CursorPagination`. Configurable global o por vista.
- **Filtros**: `DjangoFilterBackend` (declarativo), `SearchFilter` (búsqueda), `OrderingFilter` (orden). Se combinan en `filter_backends`.
- **`FilterSet`** custom para filtros complejos con lookups específicos.
- **Throttling**: `AnonRateThrottle`, `UserRateThrottle`, `ScopedRateThrottle`. Tasas en `DEFAULT_THROTTLE_RATES`.
- En producción, throttle requiere caché compartida (Redis, Memcached).
- Todos se configuran declarativamente en la vista.

## Siguiente bloque

**Versionado, documentación automática y testing de API**. Cierra la Fase 4.

¿Seguimos?