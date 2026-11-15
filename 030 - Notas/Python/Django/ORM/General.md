---
status: seed
tags:
  - stack/backend
  - type/concept
created: 2026-10-03
updated: 2026-10-03
---

# Django ORM — Profundización

## 1. Lookups

### Qué son

Los **lookups** son la forma de expresar condiciones sobre campos en `filter()`, `exclude()`, `get()`, `annotate()`, etc. No son lambdas ni clases autogeneradas que tú instancies. Son **sufijos de nombre** que Django interpreta y traduce a SQL.

```python
Articulo.objects.filter(estado="publicado")          # lookup implícito: exact
Articulo.objects.filter(estado__iexact="publicado")  # lookup explícito: iexact
Articulo.objects.filter(visitas__gte=100)            # mayor o igual
```

La sintaxis es `campo__lookup=valor`. El doble guion bajo (`__`) separa:

- El nombre del campo.
- El lookup (opcional; por defecto `exact`).
- Y si se encadena más, el campo de la relación.

### Cómo se traduce a SQL

Cada lookup se convierte en un operador SQL:

| Lookup | SQL |
|---|---|
| `exact` | `= valor` |
| `iexact` | `ILIKE valor` |
| `contains` | `LIKE '%valor%'` |
| `icontains` | `ILIKE '%valor%'` |
| `startswith` | `LIKE 'valor%'` |
| `endswith` | `LIKE '%valor'` |
| `in` | `IN (valores)` |
| `gt`, `gte`, `lt`, `lte` | `>`, `>=`, `<`, `<=` |
| `isnull` | `IS NULL` / `IS NOT NULL` |
| `range` | `BETWEEN` |
| `regex`, `iregex` | `REGEXP` |
| `date`, `year`, `month`, `day`, `week_day`, `hour`, `minute`, `second` | extracciones de fecha |

### Lookups sobre relaciones

Puedes atravesar relaciones con `__`:

```python
Articulo.objects.filter(autor__nombre="Ana")           # autor es FK, nombre es campo
Articulo.objects.filter(autor__email__icontains="@x")  # doble salto
Articulo.objects.filter(etiquetas__nombre="django")    # M2M
```

Django genera JOINs automáticamente.

### Por qué no lambdas

Python permite `filter(lambda x: ...)`, pero solo sobre listas ya materializadas. El ORM **no materializa** antes de filtrar: traduce a SQL. Una lambda no se puede traducir a SQL. Por eso Django usa lookups declarativos: son una forma **serializable y analizable** de expresar condiciones que se pueden convertir a SQL.

Equivalencia conceptual:

```python
# Python puro (sobre lista materializada)
[x for x in articulos if x.visitas >= 100]

# Django ORM (sobre queryset, traducido a SQL)
Articulo.objects.filter(visitas__gte=100)
```

El ORM no puede usar la primera forma porque no tiene los objetos en memoria.

---

## 2. Q objects

### Qué son

Un `Q` es un objeto que encapsula una **condición** que puede combinarse con otras usando operadores lógicos. Es la forma de expresar `OR`, `NOT`, y agrupaciones en el ORM.

```python
from django.db.models import Q

Q(estado="publicado")
Q(visitas__gte=100)
```

### Operadores

- `|` → OR
- `&` → AND
- `~` → NOT (negación)

```python
Q(estado="publicado") | Q(estado="borrador")
Q(visitas__gte=100) & Q(activo=True)
~Q(estado="borrador")
```

El `~` es el operador de negación en Python, sobrecargado por `Q` para construir una condición `NOT`.

### Uso en filter

```python
Articulo.objects.filter(Q(estado="publicado") | Q(estado="borrador"))
Articulo.objects.filter(~Q(estado="borrador"))
Articulo.objects.filter(Q(autor__activo=True) & ~Q(estado="borrador"))
```

### Por qué existen

Sin `Q`, `filter(a=1, b=2)` siempre es `AND`. No puedes expresar `OR` ni `NOT` con kwargs. `Q` resuelve eso.

```python
# Imposible con kwargs
Articulo.objects.filter(estado="publicado" OR estado="borrador")   # sintaxis inválida

# Con Q
Articulo.objects.filter(Q(estado="publicado") | Q(estado="borrador"))
```

### Combinar Q con kwargs

Puedes mezclar:

```python
Articulo.objects.filter(Q(estado="publicado") | Q(estado="borrador"), autor=ana)
# WHERE (estado = 'publicado' OR estado = 'borrador') AND autor_id = 1
```

Los kwargs se combinan con `AND` con el bloque de Q.

### Anidamiento

```python
Q(autor__activo=True) & (Q(estado="publicado") | Q(estado="borrador"))
```

Los paréntesis agrupan. Django respeta la precedencia.

### Construcción dinámica

```python
q = Q()
for termino in terminos:
    q |= Q(titulo__icontains=termino)
Articulo.objects.filter(q)
```

Útil para búsquedas con múltiples términos.

---

## 3. F expressions

### Qué son

Una `F` representa una **referencia a un campo del modelo** dentro de una expresión. Sirve para operar en la base de datos **sin traer el valor a Python**.

```python
from django.db.models import F

Articulo.objects.filter(visitas__gt=F("comentarios"))
```

Esto compara `visitas` con `comentarios` **en la DB**, sin traer nada a Python.

### Para qué sirven

**a) Comparar campos entre sí:**

```python
Articulo.objects.filter(visitas__gt=F("comentarios"))
```

Sin `F`, tendrías que traer todos los artículos a Python y comparar uno por uno.

**b) Actualizar en base a otro valor:**

```python
Articulo.objects.filter(id=1).update(visitas=F("visitas") + 1)
```

Esto genera `UPDATE articulo SET visitas = visitas + 1 WHERE id = 1`. **No hay race condition** porque la operación ocurre en la DB.

Contraste con Python puro:

```python
articulo = Articulo.objects.get(id=1)
articulo.visitas += 1
articulo.save()
# Esto hace SELECT, luego UPDATE. Si dos procesos lo hacen a la vez, se pierde un incremento.
```

**c) Anotaciones:**

```python
from django.db.models import F

Articulo.objects.annotate(doble_visitas=F("visitas") * 2)
```

### Combinaciones

```python
F("precio") * F("cantidad")
F("visitas") + 1
F("nombre") + " " + F("apellido")   # concatenación (solo Postgres y algunos backends)
```

### `F` vs traer el valor

| Con F | Sin F |
|---|---|
| Una sola query UPDATE | SELECT + UPDATE |
| Sin race conditions | Race conditions posibles |
| La DB hace el cálculo | Python hace el cálculo |
| No trae datos a memoria | Trae datos a memoria |

---

## 4. Aggregations (agregaciones)

### Qué son

Operaciones que **resumen** un conjunto de filas en un valor o en un conjunto de valores agrupados. Son las funciones `COUNT`, `SUM`, `AVG`, `MAX`, `MIN`, `GROUP BY` de SQL.

Django las expone en dos formas:

- **`aggregate()`**: resumen global, devuelve un dict.
- **`annotate()`**: resumen por fila o por grupo, devuelve un queryset con campos extra.

### Funciones disponibles

```python
from django.db.models import Count, Sum, Avg, Max, Min, StdDev, Variance
```

### `aggregate()`: resumen global

```python
Articulo.objects.aggregate(total=Count("id"))
# {'total': 42}

Articulo.objects.aggregate(
    total=Count("id"),
    promedio_visitas=Avg("visitas"),
    max_visitas=Max("visitas"),
)
# {'total': 42, 'promedio_visitas': 15.3, 'max_visitas': 500}
```

Devuelve un diccionario, no un queryset. Ejecuta una sola query.

### `annotate()`: resumen por fila

```python
Autor.objects.annotate(num_articulos=Count("articulos"))
```

Cada autor tendrá un atributo extra `num_articulos` con el conteo de sus artículos. Genera un `GROUP BY`.

```python
for autor in Autor.objects.annotate(num_articulos=Count("articulos")):
    print(autor.nombre, autor.num_articulos)
```

### `annotate()` con `values()`: agrupación explícita

```python
Articulo.objects.values("estado").annotate(total=Count("id"))
# [{'estado': 'publicado', 'total': 10}, {'estado': 'borrador', 'total': 5}]
```

Genera `GROUP BY estado`.

### `filter()` después de `annotate()`

```python
Autor.objects.annotate(num=Count("articulos")).filter(num__gt=5)
```

Filtra por el valor anotado. Esto genera un `HAVING` en SQL, no un `WHERE`.

### Agregaciones condicionales

```python
from django.db.models import Count, Q

Autor.objects.annotate(
    publicados=Count("articulos", filter=Q(articulos__estado="publicado")),
    borradores=Count("articulos", filter=Q(articulos__estado="borrador")),
)
```

Cuenta con condición. Muy potente.

### Diferencia `aggregate` vs `annotate`

| `aggregate()` | `annotate()` |
|---|---|
| Devuelve dict | Devuelve queryset |
| Una fila de resultado | Una fila por grupo |
| No cambia el queryset | Añade atributos a cada objeto |

---

## 5. `select_related` y `prefetch_related`

### El problema: N+1 queries

Si iteras y accedes a una relación:

```python
for articulo in Articulo.objects.all():
    print(articulo.autor.nombre)   # query por cada iteración
```

- 1 query para traer todos los artículos.
- N queries para traer cada autor.

Total: N+1 queries. Es el problema de rendimiento más común en ORMs.

### `select_related`: JOIN

```python
for articulo in Articulo.objects.select_related("autor"):
    print(articulo.autor.nombre)   # una sola query con JOIN
```

`select_related` hace un **JOIN** y trae las columnas de la relación en la misma query. Funciona con:

- `ForeignKey`
- `OneToOneField`

**Solo funciona con relaciones "hacia uno"** (donde cada fila tiene exactamente una fila relacionada).

```python
Articulo.objects.select_related("autor", "autor__perfil")
```

Puedes encadenar con `__` para relaciones anidadas.

### `prefetch_related`: queries separadas

```python
for articulo in Articulo.objects.prefetch_related("etiquetas"):
    for etiqueta in articulo.etiquetas.all():
        print(etiqueta.nombre)
```

`prefetch_related` hace **una query separada** por relación y luego las une en Python. Funciona con:

- `ManyToManyField`
- Relaciones reversas (`ForeignKey` desde el otro lado)
- `GenericForeignKey`

No puede hacer JOIN porque una fila podría tener múltiples relacionados (cardinalidad 1-N o N-N). En su lugar, Django hace:

1. Query principal: `SELECT * FROM articulo`.
2. Query secundaria: `SELECT * FROM etiqueta WHERE articulo_id IN (...)`.
3. Une en Python.

Total: 2 queries en lugar de N+1.

### Cuándo usar cada uno

| Relación | Método |
|---|---|
| `ForeignKey` | `select_related` |
| `OneToOneField` | `select_related` |
| `ManyToManyField` | `prefetch_related` |
| Reversa de `ForeignKey` | `prefetch_related` |
| `GenericForeignKey` | `prefetch_related` |

### Combinación

```python
Articulo.objects.select_related("autor").prefetch_related("etiquetas", "comentarios")
```

### `Prefetch` para personalizar

```python
from django.db.models import Prefetch

Articulo.objects.prefetch_related(
    Prefetch("comentarios", queryset=Comentario.objects.filter(aprobado=True))
)
```

Permite filtrar o anotar el queryset de la relación prefetched.

### Regla práctica

- Si vas a acceder a una relación en un loop, **siempre** usa uno de los dos.
- `select_related` para relaciones "hacia uno".
- `prefetch_related` para "hacia muchos".
- Mide con `django-debug-toolbar` o `assertNumQueries` en tests.

### Ejemplo con contador de queries

```python
from django.test import TestCase

class QueryTests(TestCase):
    def test_n_mas_uno(self):
        with self.assertNumQueries(1):
            list(Articulo.objects.select_related("autor"))
```

`assertNumQueries` verifica cuántas queries se ejecutan. Es la forma de detectar N+1 en tests.

---

## 6. Resumen integrado

**Lookups**: sufijos (`__gte`, `__icontains`, etc.) que Django traduce a SQL. No son lambdas porque el ORM traduce a SQL, no filtra en Python.

**Q**: objeto que encapsula condiciones combinables con `|` (OR), `&` (AND), `~` (NOT). Necesario para expresar OR/NOT, imposible con kwargs.

**F**: referencia a un campo del modelo dentro de una expresión. Permite operar en la DB sin traer valores a Python. Evita race conditions en updates.

**aggregate()**: resumen global, devuelve dict. `COUNT`, `SUM`, `AVG`, `MAX`, `MIN`.

**annotate()**: resumen por fila o grupo, devuelve queryset con campos extra. Genera `GROUP BY`.

**select_related**: JOIN para relaciones "hacia uno" (FK, OneToOne). Una query.

**prefetch_related**: queries separadas para relaciones "hacia muchos" (M2M, reversas). Dos queries en lugar de N+1.

**Regla general**: si vas a acceder a relaciones en un loop, usa `select_related` o `prefetch_related`. Es la optimización más importante del ORM.