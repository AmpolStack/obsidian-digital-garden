---
estado: semilla
tags:
- stack/backend
- tipo/concepto
created: 2026-10-07
updated: 2026-10-07
---

Vamos con `GenericAPIView` y mixins.

## El problema que resuelven

En el bloque anterior escribimos un CRUD con `APIView`. Fíjate en el patrón repetido:

```python
class ListaArticulos(APIView):
    def get(self, request):
        qs = Articulo.objects.all()
        serializer = ArticuloSerializer(qs, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = ArticuloSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=201)
        return Response(serializer.errors, status=400)

class DetalleArticulo(APIView):
    def get(self, request, pk):
        obj = get_object_or_404(Articulo, pk=pk)
        serializer = ArticuloSerializer(obj)
        return Response(serializer.data)

    def put(self, request, pk):
        obj = get_object_or_404(Articulo, pk=pk)
        serializer = ArticuloSerializer(obj, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=400)

    def delete(self, request, pk):
        obj = get_object_or_404(Articulo, pk=pk)
        obj.delete()
        return Response(status=204)
```

Todo esto hace lo mismo: obtener queryset, serializar, validar, guardar, devolver. `GenericAPIView` y los mixins encapsulan ese patrón.

## `GenericAPIView`

Es una subclase de `APIView` que añade dos cosas:

- `queryset` y `serializer_class` como atributos de clase.
- Métodos helper: `get_queryset()`, `get_serializer()`, `get_object()`, `get_serializer_class()`, `filter_queryset()`, `paginate_queryset()`.

```python
from rest_framework.generics import GenericAPIView
from rest_framework.response import Response

class ListaArticulos(GenericAPIView):
    queryset = Articulo.objects.all()
    serializer_class = ArticuloSerializer

    def get(self, request):
        qs = self.get_queryset()
        serializer = self.get_serializer(qs, many=True)
        return Response(serializer.data)
```

`get_queryset()` devuelve el queryset (o lo construye si sobreescribes). `get_serializer()` instancia el serializer con el contexto adecuado. `get_object()` busca el objeto por `pk` (o `lookup_field`) y lanza 404 si no existe.

Pero todavía escribes el `get` y el `post` a mano. Los mixins van un paso más allá.

## Mixins

Los mixins son clases que implementan **una acción** del CRUD. Se combinan con `GenericAPIView` para construir vistas:

| Mixin | Acción | Método HTTP |
|---|---|---|
| `ListModelMixin` | `list()` | GET (colección) |
| `CreateModelMixin` | `create()` | POST |
| `RetrieveModelMixin` | `retrieve()` | GET (detalle) |
| `UpdateModelMixin` | `update()` | PUT / PATCH |
| `DestroyModelMixin` | `destroy()` | DELETE |

Cada mixin implementa su método y sabe qué hacer. Tú los combinas.

## Vistas genéricas concretas

DRF trae vistas preconstruidas que combinan `GenericAPIView` con mixins:

| Vista | Composición | Acciones |
|---|---|---|
| `ListAPIView` | `GenericAPIView` + `ListModelMixin` | GET colección |
| `CreateAPIView` | `GenericAPIView` + `CreateModelMixin` | POST |
| `RetrieveAPIView` | `GenericAPIView` + `RetrieveModelMixin` | GET detalle |
| `UpdateAPIView` | `GenericAPIView` + `UpdateModelMixin` | PUT / PATCH |
| `DestroyAPIView` | `GenericAPIView` + `DestroyModelMixin` | DELETE |
| `ListCreateAPIView` | List + Create | GET + POST |
| `RetrieveUpdateAPIView` | Retrieve + Update | GET + PUT + PATCH |
| `RetrieveDestroyAPIView` | Retrieve + Destroy | GET + DELETE |
| `RetrieveUpdateDestroyAPIView` | Retrieve + Update + Destroy | GET + PUT + PATCH + DELETE |

## El mismo CRUD, ahora con genéricas

```python
from rest_framework import generics

class ListaArticulos(generics.ListCreateAPIView):
    queryset = Articulo.objects.all()
    serializer_class = ArticuloSerializer

class DetalleArticulo(generics.RetrieveUpdateDestroyAPIView):
    queryset = Articulo.objects.all()
    serializer_class = ArticuloSerializer
```

Eso es todo. Las mismas dos rutas:

```python
path("articulos/", ListaArticulos.as_view()),
path("articulos/<int:pk>/", DetalleArticulo.as_view()),
```

Compara con el bloque anterior: 30 líneas de `APIView` reducidas a 4. Los mixins hacen el trabajo.

## Cómo funcionan por dentro

`ListCreateAPIView` hereda de `GenericAPIView`, `ListModelMixin` y `CreateModelMixin`. Su método `get` es:

```python
def get(self, request, *args, **kwargs):
    return self.list(request, *args, **kwargs)
```

Y `list` (de `ListModelMixin`) hace:

```python
def list(self, request, *args, **kwargs):
    queryset = self.filter_queryset(self.get_queryset())
    page = self.paginate_queryset(queryset)
    if page is not None:
        serializer = self.get_serializer(page, many=True)
        return self.get_paginated_response(serializer.data)
    serializer = self.get_serializer(queryset, many=True)
    return Response(serializer.data)
```

`post` llama a `create`, que valida, guarda y devuelve 201 o 400.

No hay magia. Son métodos que encapsulan el patrón que ya escribiste a mano.

## Sobreescribir comportamiento

Puedes sobreescribir cualquier método de la cadena:

```python
class ListaArticulos(generics.ListCreateAPIView):
    queryset = Articulo.objects.all()
    serializer_class = ArticuloSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        estado = self.request.query_params.get("estado")
        if estado:
            qs = qs.filter(estado=estado)
        return qs

    def perform_create(self, serializer):
        serializer.save(autor=self.request.user)
```

`get_queryset` para filtrar. `perform_create` es el hook que DRF llama antes de guardar; sobreescribirlo es la forma limpia de añadir lógica al `create` (por ejemplo, asignar el autor).

Hooks que puedes sobreescribir:

- `get_queryset()`: qué queryset usar.
- `get_serializer_class()`: qué serializer usar (útil si varía por acción).
- `get_serializer_context()`: contexto extra para el serializer.
- `perform_create(serializer)`: qué hacer al crear.
- `perform_update(serializer)`: qué hacer al actualizar.
- `perform_destroy(instance)`: qué hacer al borrar.

## `get_object()` y `lookup_field`

`RetrieveUpdateDestroyAPIView` busca el objeto por `pk` por defecto. Puedes cambiar el campo:

```python
class DetalleArticulo(generics.RetrieveUpdateDestroyAPIView):
    queryset = Articulo.objects.all()
    serializer_class = ArticuloSerializer
    lookup_field = "slug"
    lookup_url_kwarg = "slug"   # nombre del parámetro en la URL
```

Ruta:

```python
path("articulos/<slug:slug>/", DetalleArticulo.as_view()),
```

## `get_serializer_class()` dinámico

Si quieres distintos serializers por acción:

```python
class ListaArticulos(generics.ListCreateAPIView):
    queryset = Articulo.objects.all()

    def get_serializer_class(self):
        if self.request.method == "POST":
            return ArticuloCreateSerializer
        return ArticuloListSerializer
```

Patrón común: serializer ligero para listar, completo para detalle, custom para crear.

## Filtrado y paginación

`GenericAPIView` ya llama a `filter_queryset()` y `paginate_queryset()` dentro de `list()`. Solo necesitas configurar los backends:

```python
class ListaArticulos(generics.ListCreateAPIView):
    queryset = Articulo.objects.all()
    serializer_class = ArticuloSerializer
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_fields = ["estado", "autor"]
    search_fields = ["titulo", "contenido"]
    ordering_fields = ["creado_en"]
    pagination_class = PageNumberPagination
```

Con eso obtienes gratis:

- `GET /articulos/?estado=publicado`
- `GET /articulos/?search=django`
- `GET /articulos/?ordering=-creado_en`
- `GET /articulos/?page=2`

Lo veremos en detalle en el bloque de filtros y paginación.

## Cuándo usar genéricas vs `APIView`

**Genéricas**:
- CRUD estándar sobre un modelo.
- Quieres reutilizar sin escribir el esqueleto.
- La lógica encaja en el patrón list/create/retrieve/update/destroy.

**`APIView`**:
- Endpoint que no es un CRUD.
- Auth, webhooks, healthchecks, agregaciones.
- Lógica muy específica que no encaja en el patrón.

**Regla**: si tu endpoint hace "listar, crear, ver, editar o borrar" un recurso, usa genéricas. Si no, `APIView`.

## Ejemplo completo

```python
# serializers.py
from rest_framework import serializers
from .models import Articulo

class ArticuloSerializer(serializers.ModelSerializer):
    class Meta:
        model = Articulo
        fields = ["id", "titulo", "contenido", "estado", "autor", "creado_en"]
        read_only_fields = ["id", "creado_en"]
```

```python
# views.py
from rest_framework import generics
from rest_framework.permissions import IsAuthenticatedOrReadOnly
from .models import Articulo
from .serializers import ArticuloSerializer

class ListaArticulos(generics.ListCreateAPIView):
    queryset = Articulo.objects.select_related("autor").all()
    serializer_class = ArticuloSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        qs = super().get_queryset()
        estado = self.request.query_params.get("estado")
        if estado:
            qs = qs.filter(estado=estado)
        return qs

    def perform_create(self, serializer):
        serializer.save(autor=self.request.user)

class DetalleArticulo(generics.RetrieveUpdateDestroyAPIView):
    queryset = Articulo.objects.select_related("autor").all()
    serializer_class = ArticuloSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]
```

```python
# urls.py
path("articulos/", ListaArticulos.as_view()),
path("articulos/<int:pk>/", DetalleArticulo.as_view()),
```

Eso es un CRUD completo con filtrado, permisos y lógica de creación, en menos de 30 líneas.

## Resumen

- `GenericAPIView` añade `queryset`, `serializer_class`, y helpers (`get_queryset`, `get_serializer`, `get_object`, etc.).
- Los mixins implementan cada acción del CRUD (`list`, `create`, `retrieve`, `update`, `destroy`).
- Las vistas genéricas combinan `GenericAPIView` + mixins: `ListCreateAPIView`, `RetrieveUpdateDestroyAPIView`, etc.
- Reducen el CRUD a `queryset` + `serializer_class`.
- Se sobreescriben con `get_queryset`, `get_serializer_class`, `perform_create`, `perform_update`, `perform_destroy`.
- Filtrado y paginación ya están integrados; solo configuras los backends.
- Genéricas para CRUDs; `APIView` para todo lo demás.

## Siguiente bloque

**`ViewSet` y `ModelViewSet`**. Agrupan todo el CRUD en una sola clase y, con un router, generan las URLs automáticamente. Es lo que usarás en el 90% de los casos reales.

¿Seguimos?