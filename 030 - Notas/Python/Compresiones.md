---
status: seed
tags:
  - stack/backend
  - type/concept
created: 2026-10-03
updated: 2026-10-03
---

En [[Python]] una compresión es azúcar sintáctica extrema, se refiere a la capacidad de hacer transformaciones rápidas a listas con expresiones muy similares a las lambda

## Sintaxis
La sintaxis de estás expresiones de compresión cambia en función de la estructura de datos que se busque implementar, estas son las siguientes:

### **Listas**
Utiliza la siguiente sintaxis 
```
[ expresion   for  variable  in  iterable ]
     ↑                                     ↑
  qué guardas                       de dónde lo saco
```
Ejemplo: 
```python
numeros = [1,2,3,4,5,6,7,8,9,10];
numeros_al_cuadrado = [x**2 for x in numeros]
print(numeros_al_cuadrado) # [1, 4, 9, 16, 25, 36, 49, 64, 81, 100]
```

### Diccionarios
Utiliza la siguiente sintaxis 
```
[ key : value  for  variable  in  iterable ]
     ↑                                     ↑
  qué guardas                       de dónde lo saco
```
Ejemplo: 
```python
numeros = [1,2,3,4,5,6,7,8,9,10];

def setLabel(number : int):
    return "par" if number % 2 == 0 else "impar";
    
dict_pares = {x : setLabel(x) for x in numeros}

print(dict_pares)
# {1: 'impar', 2: 'par', 3: 'impar', 4: 'par', 5: 'impar', 6: 'par', 7: 'impar', 8: 'par', 9: 'impar', 10: 'par'}
```

### Set
En este caso el *set* automáticamente ignora los valores que ya existan en sus datos, entendiendo que el *set* es algo así como un *HashMap* y no almacena valores repetidos
Usa la misma expresión de los *List* pero con los corchetes:
```
{ expression  for  variable  in  iterable }
     ↑                                     ↑
  qué guardas                       de dónde lo saco
```
Ejemplo:
```python
texto = "el pythonista"

# Letras únicas (sin espacios)
letras = {c for c in texto if c != " "}
print(letras)  # {'e', 'l', 'p', 'y', 't', 'h', 'o', 'n', 'i', 's', 'a'}
```


## Condicionales
Para esto y otras cosas visitar el siguiente articulo:
https://elpythonista.com/list-comprehensions-python
