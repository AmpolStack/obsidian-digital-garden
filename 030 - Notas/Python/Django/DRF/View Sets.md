---
status: seed
tags:
  - stack/backend
  - type/concept
created: 2026-10-07
updated: 2026-10-07
---

Vamos con `ViewSet` y `ModelViewSet`. Este es el bloque más importante de DRF: es lo que usarás en el 90% de los casos reales.

## El problema que resuelven

Con genéricas, un CRUD necesita **dos clases** y **dos rutas**:

```python
class ListaArticulos(generics.ListCreateAPIView):
    queryset = Articulo.objects.all()
    serializer_class = ArticuloSerializer

class DetalleArticulo(generics.RetrieveUpdateDestroyAPIView):
    queryset = Articulo.objects.all()
    serializer_class = ArticuloSerializer
```

```python
path("articulos/", ListaArticulos.as_view()),
path("articulos/<int:pk>/", DetalleArticulo.as_view()),
```

Dos clases para el mismo recurso. Los `ViewSet` unifican todo en **una sola clase**.

## `ViewSet` base

`ViewSet` es una clase que agrupa varios métodos (acciones) en una sola unidad. A diferencia de `APIView` y `GenericAPIView`, **no tiene `get`/`post`**. Tiene `list`, `create`, `retrieve`, etc., que se mapean a métodos HTTP según cómo se enrute.

```python
from rest_framework import viewsets
from rest_framework.response import Response

class ArticuloViewSet(viewsets.ViewSet):
    def list(self, request):
        qs = Articulo.objects.all()
        serializer = ArticuloSerializer(qs, many=True)
        return Response(serializer.data)

    def create(self, request):
        serializer = ArticuloSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=201)
        return Response(serializer.errors, status=400)

    def retrieve(self, request, pk=None):
        articulo = get_object_or_404(Articulo, pk=pk)
        serializer = ArticuloSerializer(articulo)
        return Response(serializer.data)
```

`ViewSet` por sí solo **no genera URLs**. Necesitas un **router** que las mapee. El router sabe que `list` va con `GET /recurso/`, `retrieve` con `GET /recurso/{pk}/`, etc.

## `ModelViewSet`

`ModelViewSet` combina `GenericViewSet` (que trae los helpers de `GenericAPIView`) con **todos los mixins**:

- `ListModelMixin` → `list`
- `CreateModelMixin` → `create`
- `RetrieveModelMixin` → `retrieve`
- `UpdateModelMixin` → `update` / `partial_update`
- `DestroyModelMixin` → `destroy`

Es decir, `ModelViewSet` implementa el CRUD completo. Solo configuras `queryset` y `serializer_class`:

```python
from rest_framework import viewsets

class ArticuloViewSet(viewsets.ModelViewSet):
    queryset = Articulo.objects.all()
    serializer_class = ArticuloSerializer
```

Eso es todo. Seis endpoints en tres líneas.

## Routers

El router genera las URLs automáticamente a partir del ViewSet:

```python
from rest_framework.routers import DefaultRouter

router = DefaultRouter()
router.register(r"articulos", ArticuloViewSet, basename="articulo")

urlpatterns = router.urls
```

`DefaultRouter` genera:

| Método | URL | Acción |
|---|---|---|
| GET | `/articulos/` | `list` |
| POST | `/articulos/` | `create` |
| GET | `/articulos/{pk}/` | `retrieve` |
| PUT | `/articulos/{pk}/` | `update` |
| PATCH | `/articulos/{pk}/` | `partial_update` |
| DELETE | `/articulos/{pk}/` | `destroy` |

Además, `DefaultRouter` (a diferencia de `SimpleRouter`) añade una vista raíz en `/` que lista todos los endpoints registrados. Útil en desarrollo, opcional en producción.

### `basename`

Si el ViewSet tiene `queryset`, DRF infiere el `basename` del modelo (`articulo`). Si no tiene `queryset` (porque `get_queryset` es dinámico), debes darlo explícitamente:

```python
router.register(r"articulos", ArticuloViewSet, basename="articulo")
```

El `basename` se usa para nombrar las rutas (`articulo-list`, `articulo-detail`) y para `reverse()`.

### Registrar varios ViewSets

```python
router = DefaultRouter()
router.register(r"articulos", ArticuloViewSet, basename="articulo")
router.register(r"autores", AutorViewSet, basename="autor")
router.register(r"comentarios", ComentarioViewSet, basename="comentario")

urlpatterns = router.urls
```

### Combinar router con `urls.py` normal

```python
urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include(router.urls)),
    path("api/auth/login/", LoginView.as_view()),
]
```

## `@action`: endpoints custom

El CRUD estándar no cubre todo. Para endpoints extra dentro del ViewSet, usas `@action`:

```python
from rest_framework.decorators import action
from rest_framework.response import Response

class ArticuloViewSet(viewsets.ModelViewSet):
    queryset = Articulo.objects.all()
    serializer_class = ArticuloSerializer

    @action(detail=False, methods=["get"])
    def destacados(self, request):
        qs = self.get_queryset().filter(destacado=True)
        serializer = self.get_serializer(qs, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=["post"])
    def publicar(self, request, pk=None):
        articulo = self.get_object()
        articulo.estado = "publicado"
        articulo.save()
        return Response({"status": "publicado"})

    @action(detail=True, methods=["get"], url_path="comentarios")
    def comentarios(self, request, pk=None):
        articulo = self.get_object()
        comentarios = articulo.comentarios.all()
        serializer = ComentarioSerializer(comentarios, many=True)
        return Response(serializer.data)
```

Con el router, se generan automáticamente:

- `GET /articulos/destacados/`
- `POST /articulos/{pk}/publicar/`
- `GET /articulos/{pk}/comentarios/`

### `detail=True` vs `detail=False`

- **`detail=True`**: la acción opera sobre un objeto específico. Recibe `pk`. URL: `/recurso/{pk}/accion/`.
- **`detail=False`**: la acción opera sobre la colección. No recibe `pk`. URL: `/recurso/accion/`.

### Parámetros de `@action`

- **`methods`**: métodos HTTP permitidos (`["get"]`, `["post"]`, `["get", "post"]`).
- **`url_path`**: nombre en la URL (por defecto, el nombre del método).
- **`url_name`**: nombre para `reverse()` (por defecto, el nombre del método con guiones).
- **`permission_classes`**: permisos específicos para esta acción.
- **`serializer_class`**: serializer específico para esta acción.
- **`pagination_class`**, **`filter_backends`**, etc.

## Sobreescribir comportamiento

Igual que con genéricas, puedes sobreescribir:

```python
class ArticuloViewSet(viewsets.ModelViewSet):
    serializer_class = ArticuloSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        qs = Articulo.objects.select_related("autor").all()
        estado = self.request.query_params.get("estado")
        if estado:
            qs = qs.filter(estado=estado)
        return qs

    def perform_create(self, serializer):
        serializer.save(autor=self.request.user)

    def get_serializer_class(self):
        if self.action == "list":
            return ArticuloListSerializer
        return ArticuloSerializer
```

`self.action` es el nombre de la acción actual (`"list"`, `"create"`, `"retrieve"`, `"update"`, `"partial_update"`, `"destroy"`, o el nombre del `@action`). Útil para variar comportamiento por acción.

## Ejemplo completo

```python
# serializers.py
from rest_framework import serializers
from .models import Articulo

class ArticuloSerializer(serializers.ModelSerializer):
    autor_nombre = serializers.CharField(source="autor.nombre", read_only=True)

    class Meta:
        model = Articulo
        fields = ["id", "titulo", "contenido", "estado", "autor", "autor_nombre", "creado_en"]
        read_only_fields = ["id", "creado_en"]
```

```python
# views.py
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticatedOrReadOnly
from .models import Articulo
from .serializers import ArticuloSerializer

class ArticuloViewSet(viewsets.ModelViewSet):
    serializer_class = ArticuloSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        qs = Articulo.objects.select_related("autor").all()
        estado = self.request.query_params.get("estado")
        if estado:
            qs = qs.filter(estado=estado)
        return qs

    def perform_create(self, serializer):
        serializer.save(autor=self.request.user)

    @action(detail=False, methods=["get"])
    def destacados(self, request):
        qs = self.get_queryset().filter(destacado=True)
        serializer = self.get_serializer(qs, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=["post"])
    def publicar(self, request, pk=None):
        articulo = self.get_object()
        articulo.estado = "publicado"
        articulo.save()
        return Response({"status": "publicado"})
```

```python
# urls.py
from rest_framework.routers import DefaultRouter
from .views import ArticuloViewSet

router = DefaultRouter()
router.register(r"articulos", ArticuloViewSet, basename="articulo")

urlpatterns = router.urls
```

Eso genera:

- `GET /articulos/`
- `POST /articulos/`
- `GET /articulos/{pk}/`
- `PUT /articulos/{pk}/`
- `PATCH /articulos/{pk}/`
- `DELETE /articulos/{pk}/`
- `GET /articulos/destacados/`
- `POST /articulos/{pk}/publicar/`

Todo desde una sola clase y unas pocas líneas de configuración.

## Comparación de enfoques

| Enfoque | Clases | Rutas | Verbosidad | Control |
|---|---|---|---|---|
| `APIView` | 1 por endpoint | A mano | Alta | Total |
| Genéricas | 1-2 por recurso | A mano | Media | Alto |
| `ModelViewSet` + Router | 1 por recurso | Automáticas | Baja | Medio |
| `ModelViewSet` + Router + `@action` | 1 por recurso | Automáticas + custom | Baja | Medio |

Para CRUDs reales, `ModelViewSet` + Router es el punto óptimo.

## Cuándo NO usar ViewSet

- Endpoints que no son CRUD (auth, webhooks, healthchecks): `APIView`.
- Recursos muy anidados o con rutas no estándar: a veces genéricas o `APIView` es más claro.
- Cuando necesitas control total sobre las URLs: router + `include()` con patrones custom.

## Resumen

- `ViewSet` agrupa acciones (`list`, `create`, `retrieve`, `update`, `destroy`) en una clase.
- `ModelViewSet` implementa el CRUD completo. Solo configuras `queryset` y `serializer_class`.
- El router genera las URLs automáticamente a partir del ViewSet.
- `DefaultRouter` añade vista raíz en `/`. `SimpleRouter` no.
- `@action` añade endpoints custom. `detail=True` para objetos, `detail=False` para colecciones.
- `self.action` te dice qué acción se está ejecutando, útil para variar comportamiento.
- Para CRUDs reales, `ModelViewSet` + Router es el estándar.

## Siguiente bloque

**Autenticación y permisos en DRF**. Session, Token, JWT; permisos built-in y custom; permisos por acción.

¿Seguimos?