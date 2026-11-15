---
status: seed
tags:
  - stack/backend
  - type/concept
created: 2026-10-03
updated: 2026-10-03
---

Los modelos en el [[ORM]] de [[django]] funcionan de la siguiente forma, todos nacen desde el objeto `models.Model` de la librería `django.db` y tiene unas capacidades de mapeo importantes, muy similares a la de la mayoría, utilizando siempre code-first como en el siguiente ejemplo:
```python
from django.db import models

class Autor(models.Model):
    nombre = models.CharField(max_length=100)
    email = models.EmailField(unique=True)
    bio = models.TextField(blank=True)
    activo = models.BooleanField(default=True)
    creado_en = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.nombre
```

## Reglas:

- Hereda de `models.Model`.
    
- Cada atributo es un campo. Django infiere el tipo SQL.
    
- `__str__` siempre. Es lo que se muestra en el admin y en la shell.
    
- No defines `id`: Django lo añade automáticamente como `AutoField` (o `BigAutoField` según `DEFAULT_AUTO_FIELD`).
    

## Tipos de campo esenciales

|Campo|Uso|Notas|
|---|---|---|
|`CharField`|strings cortos|Requiere `max_length`|
|`TextField`|strings largos|Sin límite|
|`IntegerField`, `BigIntegerField`, `SmallIntegerField`|enteros|—|
|`FloatField`, `DecimalField`|decimales|`DecimalField` requiere `max_digits` y `decimal_places`|
|`BooleanField`|bool|`NullBooleanField` deprecado|
|`DateField`, `DateTimeField`, `TimeField`|fechas|`auto_now_add` al crear, `auto_now` al guardar|
|`EmailField`, `URLField`, `SlugField`|strings validados|Validación automática|
|`UUIDField`|UUID|`default=uuid.uuid4`|
|`JSONField`|JSON|Postgres y SQLite lo soportan nativo|
|`FileField`, `ImageField`|archivos|Requieren `MEDIA_ROOT`|
|`ForeignKey`, `OneToOneField`, `ManyToManyField`|relaciones|Ver abajo|

## Parámetros comunes

- **`null=True`**: permite NULL en la columna. Afecta a DB.
    
- **`blank=True`**: permite vacío en formularios. Afecta a validación.
    
- **`default=X`**: valor por defecto. Puede ser valor o callable (`default=timezone.now`).
    
- **`unique=True`**: índice único.
    
- **`db_index=True`**: índice no único.
    
- **`choices=[...]`**: valores válidos limitados.
    
- **`verbose_name`**: nombre legible en admin y formularios.
    
- **`help_text`**: descripción en admin.
    
- **`editable=False`**: no aparece en formularios.
    

**`null` vs `blank`**: casi siempre van juntos para strings (`null=True, blank=True`). Para strings, Django recomienda **no usar `null=True`** y preferir `blank=True` con default `""`. Para fechas, números y relaciones, `null=True` es lo correcto.

además de permitir realizar [[Relaciones]], usar la [[Meta class]] y registrar [[Managers]]
