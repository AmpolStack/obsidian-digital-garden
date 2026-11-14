---
estado: seed
tags:
  - stack/backend
  - type/concept
created: 2026-10-03
updated: 2026-10-03
---

Gestionar excepciones en [[Python]] es bastante similar al resto de lenguajes, utilizando las mismas nomenclaturas y patrones, más con alguna que otra diferencia, la sintaxis es la siguiente:

```python
try:
    algo()
except ValueError as e:
    manejar(e)
except (KeyError, IndexError):
    otro()
except Exception as e:
    log(e)
    raise # Equivalente a Throw en la mayoría de lenguajes
else:
    print("sin excepción")
finally:
    print("siempre")
```

Para crear una excepción se hace heredando del objeto `Exception` tal que así:
```python
class MiError(Exception):
    pass

class ErrorDeValidacion(MiError):
    def __init__(self, campo, mensaje):
        self.campo = campo
        self.mensaje = mensaje
        super().__init__(f"{campo}: {mensaje}")
```

Es posible volver a lanzar una excepción dadas sus condiciones sin perder el historial de error o `traceback`, esto por medio de la instrucción `raise`:
```python
try:
    algo()
except ValueError as e:
    print(f"error: {e}")
    raise            # relanza la misma excepción, mantiene el traceback
```

Para encadenar excepciones se hace con la siguiente sintaxis:
```python
try:
    int("abc")
except ValueError as e:
    raise MiError("no se pudo convertir") from e
```
