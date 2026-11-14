---
estado: seed
tags:
  - stack/backend
  - type/concept
created: 2026-10-05
updated: 2026-10-05
---

### `APIView`: la base

`APIView` es la clase base de [[DRF]]. Hereda de `View` de Django, pero añade todo lo anterior.

```python
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status

class ListaArticulos(APIView):
    def get(self, request):
        articulos = Articulo.objects.all()
        data = [{"id": a.id, "titulo": a.titulo} for a in articulos]
        return Response(data)

    def post(self, request):
        titulo = request.data.get("titulo")
        articulo = Articulo.objects.create(titulo=titulo)
        return Response({"id": articulo.id}, status=status.HTTP_201_CREATED)
```

Y la ruta:

```python
path("articulos/", ListaArticulos.as_view(), name="lista_articulos"),
```

Puntos clave:

- **Una clase = una ruta.** Cada `APIView` corresponde a una URL.
- **Despacho por método HTTP automático.** `GET` llama a `get`, `POST` a `post`, etc. No necesitas `@require_*`.
- **Método no implementado → 405** automático.
- **`request.data`** es el body parseado (JSON, form, multipart, según el `Content-Type`).
- **`request.query_params`** es el equivalente a `request.GET` pero con nombre más claro.
- **`Response`** acepta datos Python (dict, list) y DRF los serializa al renderer adecuado.

### `Request` de DRF en detalle

`request.data`: body parseado. Funciona con JSON, form-data, multipart, y lo que configures. Si el body es inválido, DRF lanza `ParseError` (400).

`request.query_params`: query params. Equivalente a `request.GET` de Django.

`request.user`: usuario autenticado. Igual que en Django.

`request.auth`: el token o credencial usada. Útil para token auth y JWT.

`request.method`, `request.path`, `request.headers`, `request.COOKIES`, `request.session`: pasan a través del `HttpRequest` subyacente.

`request.content_type`: tipo de contenido.

### `Response` de DRF en detalle

```python
Response(data, status=200, headers=None, content_type=None)
```

- `data`: dict, list, string, lo que sea serializable.
- `status`: código HTTP. Usa las constantes de `rest_framework.status` (`HTTP_200_OK`, `HTTP_201_CREATED`, `HTTP_400_BAD_REQUEST`, etc.).
- `headers`: headers extra.

`Response` no se envía directamente. DRF la pasa por el **renderer** configurado, que la convierte a bytes según el `Accept` del cliente. En el 99% de los casos, JSON.

### Status codes

DRF provee constantes para no escribir números mágicos:

```python
from rest_framework import status

status.HTTP_200_OK
status.HTTP_201_CREATED
status.HTTP_204_NO_CONTENT
status.HTTP_400_BAD_REQUEST
status.HTTP_401_UNAUTHORIZED
status.HTTP_403_FORBIDDEN
status.HTTP_404_NOT_FOUND
status.HTTP_405_METHOD_NOT_ALLOWED
status.HTTP_409_CONFLICT
status.HTTP_500_INTERNAL_SERVER_ERROR
```

Úsalas siempre.

### Autenticación y permisos en `APIView`

Se configuran como atributos de clase:

```python
from rest_framework.authentication import SessionAuthentication, BasicAuthentication
from rest_framework.permissions import IsAuthenticated, IsAdminUser

class VistaPrivada(APIView):
    authentication_classes = [SessionAuthentication]
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response({"user": request.user.username})
```

- `authentication_classes`: cómo se autentica el request. Si vacío, nadie se autentica.
- `permission_classes`: qué se exige. `AllowAny`, `IsAuthenticated`, `IsAdminUser`, `IsAuthenticatedOrReadOnly`, o custom.

Si `permission_classes` falla, DRF responde 401 (si no autenticado) o 403 (si autenticado sin permiso).

### Throttling

Rate limiting:

```python
from rest_framework.throttling import AnonRateThrottle, UserRateThrottle

class MiVista(APIView):
    throttle_classes = [AnonRateThrottle, UserRateThrottle]
```

Configuras las tasas en `settings.REST_FRAMEWORK`:

```python
REST_FRAMEWORK = {
    "DEFAULT_THROTTLE_RATES": {
        "anon": "100/day",
        "user": "1000/day",
    },
}
```

### Parsers y renderers

**Parsers**: cómo DRF interpreta el body del request. Por defecto: `JSONParser`, `FormParser`, `MultiPartParser`. Configurables por vista con `parser_classes`.

**Renderers**: cómo DRF genera el response. Por defecto: `JSONRenderer` y `BrowsableAPIRenderer`. Configurables con `renderer_classes`.

Para desactivar el Browsable API (recomendado en producción):

```python
REST_FRAMEWORK = {
    "DEFAULT_RENDERER_CLASSES": [
        "rest_framework.renderers.JSONRenderer",
    ],
}
```

### Un ejemplo completo de `APIView`

```python
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticatedOrReadOnly
from django.shortcuts import get_object_or_404
from .models import Articulo
from .serializers import ArticuloSerializer

class ListaArticulos(APIView):
    permission_classes = [IsAuthenticatedOrReadOnly]

    def get(self, request):
        qs = Articulo.objects.all()
        estado = request.query_params.get("estado")
        if estado:
            qs = qs.filter(estado=estado)
        serializer = ArticuloSerializer(qs, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = ArticuloSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(autor=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class DetalleArticulo(APIView):
    permission_classes = [IsAuthenticatedOrReadOnly]

    def get_object(self, pk):
        return get_object_or_404(Articulo, pk=pk)

    def get(self, request, pk):
        articulo = self.get_object(pk)
        serializer = ArticuloSerializer(articulo)
        return Response(serializer.data)

    def put(self, request, pk):
        articulo = self.get_object(pk)
        serializer = ArticuloSerializer(articulo, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, pk):
        articulo = self.get_object(pk)
        articulo.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
```

Rutas:

```python
path("articulos/", ListaArticulos.as_view()),
path("articulos/<int:pk>/", DetalleArticulo.as_view()),
```

Fíjate en el patrón: obtener queryset, filtrar por query params, serializar, devolver `Response`. Y en `post`/`put`, validar el serializer, guardar, devolver.

Ese es el esqueleto de una API REST con `APIView`. Es funcional, pero verboso. En los siguientes bloques veremos cómo DRF lo simplifica con `GenericAPIView`, mixins, y `ViewSet`.

### Resumen de este primer bloque

- DRF se instala con `pip install djangorestframework` y se registra en `INSTALLED_APPS`.
- El lifecycle de DRF añade una capa entre el dispatch y tu método: autenticación, permisos, throttling, parsers, renderers.
- `request` es de DRF (`Request`), no de Django. `request.data` es el body parseado.
- `Response` es de DRF, no `HttpResponse`.
- `APIView` es la base: una clase por ruta, control total.
- Autenticación, permisos y throttling se configuran como atributos de clase.
- Status codes con constantes de `rest_framework.status`.
- `APIView` es funcional pero verboso. Las capas superiores (serializers, GenericAPIView, ViewSet) lo simplifican.

### Siguiente bloque

**Serializers**. Son el corazón de DRF: convierten modelos a JSON, validan input, y manejan la lógica de create/update. Sin entenderlos, nada de lo demás tiene sentido.

¿Seguimos con serializers?