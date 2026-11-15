---
status: seed
tags:
  - stack/backend
  - type/concept
created: 2026-10-03
updated: 2026-10-20
---

Es una expresión que permite abrir y cerrar conexiones o suscripciones de acuerdo a la finalización de la tarea, es una azúcar sintáctica para la escritura de una *try-catch-finally* tradicional.
Es básicamente lo mismo que los `using` de [[C#/C#|C]]

Ejemplo:
```python
with open("archivo.txt") as f:
    contenido = f.read()
# al salir del bloque, f se cierra automáticamente
```

