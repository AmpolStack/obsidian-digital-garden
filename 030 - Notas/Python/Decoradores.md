---
status: seed
tags:
  - stack/backend
  - type/concept
created: 2026-10-03
updated: 2026-10-03
---

Un decorador en [[Python]] es básicamente una función que recibe una función y retorna otra función, su tarea es hacer tareas de wrapper en los objetos que la invocan (incluyendo funciones entendiendo que en *python* estas son objetos de primer orden).

En otras palabras es una implementación del patrón *Pipeline* pero en lugar de aplicarse en runtime se aplica en la construcción del app (1 sola vez).
```python
def loggea(fn):
    def wrapper(*args, **kwargs):
        print(f"llamando {fn.__name__}")
        return fn(*args, **kwargs)
    return wrapper

@loggea
def suma(a, b):
    return a + b

suma(1, 2)   # imprime "llamando suma", devuelve 3
```

> No confundir con los objetos como `@staticmethod` que hacen *wrap* no de la función o la clase si no que de cosas de más alto nivel como la función *def*

