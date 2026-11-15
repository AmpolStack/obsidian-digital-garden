---
status: seed
tags:
  - stack/backend
  - type/concept
created: 2026-10-03
updated: 2026-10-20
---

La modularization en [[Python]] es muy sencilla, y su complejidad disminuye entendiendo que no utiliza *namespaces* como en [[C#/C#|C]] o [[Java]], en su lugar utiliza la misma estructura de carpetas, a cambio de un único requisito, crear un archivo `__init__.py`, dicho archivo si está vacío permite la comunicación dentro y fuera del modulo, pero en dicho archivo se puede incluir de forma manual el comportamiento del módulo para que exporte únicamente lo que se le indique.

Ejemplo:
```python
# mi_app/__init__.py
from .utils import saludar
from .models import User

__all__ = ["saludar", "User"]
```

Basado en la siguiente estructura:
```
mi_app/
    __init__.py
    models.py
    views.py
    utils.py
```

Y, a diferencia de con scripts individuales, no se ejecuta así:
```python
python views.py
```

Si no que así:
```python
python -m views
```
> `m` de *module*, y no necesita de especificar la extensión, si se requiere anidar se puede hacer por medio del punto, por ejemplo `python -m views.core`

## Imports
Para importar es muy sencillo, se hace de la siguiente manera:
```python
import utils

print(utils.greet()) # llama al metodo definido en utils.py
```
> importa todo el objeto global del archivo `utils.py`

Se puede incluir un alias para evitar solapar nombres, así:
```python
import utils as utl

print(utl.greet()) # llama al metodo definido en utils.py
```

Si en lugar de importar todo el archivo se quiere importar objetos dentro o funciones, se hace de la siguiente manera:
```python
from utils import greet;

print(greet())
```
> Hace lo mismo que el anterior pero importando solo lo que ocupa y no el objeto global del archivo


