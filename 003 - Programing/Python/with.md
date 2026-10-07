Es una expresión que permite abrir y cerrar conexiones o suscripciones de acuerdo a la finalización de la tarea, es una azúcar sintáctica para la escritura de una *try-catch-finally* tradicional.
Es básicamente lo mismo que los `using` de [[003 - Programing/Backend/Lenguajes/C#/C#|C#]]

Ejemplo:
```python
with open("archivo.txt") as f:
    contenido = f.read()
# al salir del bloque, f se cierra automáticamente
```

