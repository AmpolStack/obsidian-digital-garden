---
estado: seed
tags:
  - stack/backend
  - type/concept
created: 2026-10-05
updated: 2026-10-05
---

Perfecto. Vamos con serializers, que es el corazón de DRF.

## Qué es un serializer

Un serializer es una clase que hace dos cosas:

1. **Serializar**: convertir objetos Python (modelos, querysets) a tipos primitivos (dict, list) que se puedan renderizar a JSON.
2. **Deserializar**: convertir datos entrantes (JSON parseado a dict) a objetos Python, validándolos en el proceso.

Es al `forms.py` de Django lo que DRF al Django clásico. Misma idea: validar input, convertir entre representaciones. Pero sin HTML, sin widgets, sin templates.

## `Serializer` básico

```python
from rest_framework import serializers

class ArticuloSerializer(serializers.Serializer):
    id = serializers.IntegerField(read_only=True)
    titulo = serializers.CharField(max_length=200)
    contenido = serializers.CharField()
    estado = serializers.ChoiceField(choices=["borrador", "publicado"])
    creado_en = serializers.DateTimeField(read_only=True)
```

Cada campo define:

- El tipo de dato.
- Reglas de validación.
- Si es de lectura, escritura, o ambos.

Uso para **serializar** (objeto → dict):

```python
articulo = Articulo.objects.get(pk=1)
serializer = ArticuloSerializer(articulo)
serializer.data
# {'id': 1, 'titulo': 'Hola', 'contenido': '...', 'estado': 'borrador', 'creado_en': '2025-04-01T10:00:00Z'}
```

Uso para **deserializar** (dict → objeto validado):

```python
data = {"titulo": "Nuevo", "contenido": "...", "estado": "borrador"}
serializer = ArticuloSerializer(data=data)
serializer.is_valid()   # True
serializer.validated_data
# {'titulo': 'Nuevo', 'contenido': '...', 'estado': 'borrador'}
```

Si hay errores:

```python
serializer = ArticuloSerializer(data={"titulo": ""})
serializer.is_valid()   # False
serializer.errors
# {'titulo': ['This field may not be blank.']}
```

## `ModelSerializer`

El `Serializer` básico requiere declarar cada campo a mano. `ModelSerializer` los infiere del modelo:

```python
class ArticuloSerializer(serializers.ModelSerializer):
    class Meta:
        model = Articulo
        fields = ["id", "titulo", "contenido", "estado", "autor", "creado_en"]
        read_only_fields = ["id", "creado_en"]
```

Ventajas:

- Infiere los campos del modelo.
- Infiere las validaciones (`max_length`, `unique`, `choices`, etc.).
- Genera `create()` y `update()` automáticamente.

`fields = "__all__"` incluye todos los campos. Es cómodo en desarrollo, peligroso en producción (puedes exponer campos sensibles como `password`). Mejor listarlos explícitamente.

`exclude = ["campo"]` es la alternativa, pero se prefiere `fields` explícito.

## Campos más comunes

| Campo | Uso |
|---|---|
| `CharField` | strings, `max_length`, `allow_blank` |
| `IntegerField`, `FloatField`, `DecimalField` | números |
| `BooleanField` | bool |
| `DateTimeField`, `DateField` | fechas, `format` para personalizar |
| `EmailField`, `URLField`, `SlugField` | strings validados |
| `ChoiceField` | valores limitados |
| `ListField`, `DictField` | estructuras |
| `PrimaryKeyRelatedField` | relaciones por pk |
| `SlugRelatedField` | relaciones por slug |
| `StringRelatedField` | relaciones por `__str__` |
| `HyperlinkedRelatedField` | relaciones por URL |
| `SerializerMethodField` | campo calculado con un método |

## Relaciones

**`PrimaryKeyRelatedField`** (por defecto en `ModelSerializer`):

```python
autor = serializers.PrimaryKeyRelatedField(queryset=Autor.objects.all())
# Salida: {"autor": 3}
```

**`SlugRelatedField`**:

```python
autor = serializers.SlugRelatedField(slug_field="email", queryset=Autor.objects.all())
# Salida: {"autor": "ana@x.com"}
```

**`StringRelatedField`** (solo lectura, usa `__str__`):

```python
autor = serializers.StringRelatedField()
# Salida: {"autor": "Ana"}
```

**Anidar serializers** (para mostrar el objeto completo):

```python
class AutorSerializer(serializers.ModelSerializer):
    class Meta:
        model = Autor
        fields = ["id", "nombre", "email"]

class ArticuloSerializer(serializers.ModelSerializer):
    autor = AutorSerializer(read_only=True)
    autor_id = serializers.PrimaryKeyRelatedField(
        queryset=Autor.objects.all(), source="autor", write_only=True
    )

    class Meta:
        model = Articulo
        fields = ["id", "titulo", "autor", "autor_id"]
```

`read_only=True` significa que no se puede escribir. `write_only=True` que no se muestra en la salida. `source="autor"` mapea `autor_id` al campo `autor` del modelo.

**Reverse relations** (N-1 desde el lado "uno"):

```python
class AutorSerializer(serializers.ModelSerializer):
    articulos = serializers.StringRelatedField(many=True, read_only=True)

    class Meta:
        model = Autor
        fields = ["id", "nombre", "articulos"]
```

`many=True` para listas.

## Validación

Hay tres niveles.

**1. Validación por campo** (automática o custom):

```python
class ArticuloSerializer(serializers.ModelSerializer):
    class Meta:
        model = Articulo
        fields = ["titulo", "contenido"]

    def validate_titulo(self, value):
        if len(value) < 3:
            raise serializers.ValidationError("El título debe tener al menos 3 caracteres.")
        return value
```

`validate_<nombre_campo>` se llama automáticamente.

**2. Validación cruzada** (varios campos):

```python
def validate(self, data):
    if data["estado"] == "publicado" and not data.get("contenido"):
        raise serializers.ValidationError("No se puede publicar sin contenido.")
    return data
```

`validate` recibe el dict completo de `validated_data`.

**3. Validadores reutilizables**:

```python
def validar_titulo_largo(value):
    if len(value) < 10:
        raise serializers.ValidationError("Muy corto.")

class ArticuloSerializer(serializers.ModelSerializer):
    titulo = serializers.CharField(validators=[validar_titulo_largo])
```

## `create` y `update`

`ModelSerializer` los genera automáticamente. Pero puedes sobreescribirlos:

```python
class ArticuloSerializer(serializers.ModelSerializer):
    class Meta:
        model = Articulo
        fields = ["titulo", "contenido", "autor"]

    def create(self, validated_data):
        validated_data["autor"] = self.context["request"].user
        return super().create(validated_data)

    def update(self, instance, validated_data):
        validated_data["actualizado_en"] = timezone.now()
        return super().update(instance, validated_data)
```

El `context` es un diccionario que pasas al serializer al instanciarlo. DRF automáticamente incluye `request`, `view`, `format` en el contexto cuando lo usas desde una vista.

## `SerializerMethodField`

Para campos calculados:

```python
class ArticuloSerializer(serializers.ModelSerializer):
    num_comentarios = serializers.SerializerMethodField()

    class Meta:
        model = Articulo
        fields = ["id", "titulo", "num_comentarios"]

    def get_num_comentarios(self, obj):
        return obj.comentarios.count()
```

El método `get_<nombre>` recibe el objeto y devuelve lo que quieras.

## Serializers anidados y escritura

Los serializers anidados son read-only por defecto. Para escritura anidada necesitas lógica custom en `create`/`update`:

```python
class AutorSerializer(serializers.ModelSerializer):
    class Meta:
        model = Autor
        fields = ["nombre", "email"]

class ArticuloSerializer(serializers.ModelSerializer):
    autor = AutorSerializer()

    class Meta:
        model = Articulo
        fields = ["titulo", "autor"]

    def create(self, validated_data):
        autor_data = validated_data.pop("autor")
        autor = Autor.objects.create(**autor_data)
        return Articulo.objects.create(autor=autor, **validated_data)
```

## `many=True`

Para listas:

```python
serializer = ArticuloSerializer(Articulo.objects.all(), many=True)
serializer.data
# [{'id': 1, ...}, {'id': 2, ...}]
```

Internamente DRF usa `ListSerializer`, que delega en el serializer base para cada elemento.

## `partial=True`

Para PATCH (actualización parcial):

```python
serializer = ArticuloSerializer(articulo, data=request.data, partial=True)
```

Con `partial=True`, los campos no enviados no se validan como requeridos.

## `context`

El `context` es un dict que pasas al serializer:

```python
serializer = ArticuloSerializer(articulo, context={"request": request, "view": self})
```

DRF lo rellena automáticamente cuando el serializer se usa dentro de una vista. Accedes así:

```python
def create(self, validated_data):
    user = self.context["request"].user
    ...
```

## Ejemplo completo: CRUD con `APIView` y serializer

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

    def validate_titulo(self, value):
        if len(value) < 3:
            raise serializers.ValidationError("El título debe tener al menos 3 caracteres.")
        return value

    def validate(self, data):
        if data.get("estado") == "publicado" and not data.get("contenido"):
            raise serializers.ValidationError("No se puede publicar sin contenido.")
        return data
```

```python
# views.py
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
        qs = Articulo.objects.select_related("autor").all()
        estado = request.query_params.get("estado")
        if estado:
            qs = qs.filter(estado=estado)
        serializer = ArticuloSerializer(qs, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = ArticuloSerializer(data=request.data, context={"request": request})
        if serializer.is_valid():
            serializer.save(autor=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class DetalleArticulo(APIView):
    permission_classes = [IsAuthenticatedOrReadOnly]

    def get_object(self, pk):
        return get_object_or_404(Articulo, pk=pk)

    def get(self, request, pk):
        serializer = ArticuloSerializer(self.get_object(pk))
        return Response(serializer.data)

    def put(self, request, pk):
        serializer = ArticuloSerializer(self.get_object(pk), data=request.data, context={"request": request})
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def patch(self, request, pk):
        serializer = ArticuloSerializer(self.get_object(pk), data=request.data, partial=True, context={"request": request})
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, pk):
        self.get_object(pk).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
```

Fíjate en el patrón repetido: obtener queryset, serializar, validar, guardar, devolver `Response`. Es funcional, pero verboso. En el siguiente bloque veremos `GenericAPIView` y mixins, que encapsulan este patrón.

## Resumen

- Serializer = convierte objetos a JSON y valida input. Es al `forms.py` lo que DRF al Django clásico.
- `Serializer`: campos declarados a mano. `ModelSerializer`: infiere del modelo.
- `fields = "__all__"` es cómodo pero peligroso. Lista explícitamente.
- Relaciones: `PrimaryKeyRelatedField`, `SlugRelatedField`, `StringRelatedField`, serializers anidados.
- Validación: `validate_<campo>`, `validate`, validadores custom.
- `create`/`update` se generan en `ModelSerializer`. Sobreescríbelos para lógica custom.
- `SerializerMethodField` para campos calculados.
- `many=True` para listas. `partial=True` para PATCH.
- `context` pasa datos extra (request, view). DRF lo rellena automáticamente en vistas.

## Siguiente bloque

**`GenericAPIView` + mixins**. Encapsulan el patrón repetido de `APIView` para CRUDs. Reducen el código a la mitad. Y allanan el camino a `ViewSet`.

¿Seguimos?