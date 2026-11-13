---
estado: semilla
tags:
- stack/backend
- tipo/concepto
created: 2026-10-03
updated: 2026-10-03
---

# Métodos en Python

En Python hay 3 tipos de métodos, y su naturaleza la define el decorador que los acompaña:

## 1. Sin decorador (método de instancia)

Recibe siempre la instancia como primer argumento cuando se invoca desde una instancia. El nombre `self` es convención, no keyword. El binding ocurre en el **acceso**, no en la definición.

```python
class User:
    def greet(self):
        return "Hello"

    def greetWithName(self, name: str):
        return f"Hello {name}"
```

Comportamiento según cómo se accede:

| Acceso | Resultado |
|--------|-----------|
| `u.greet()` | bound a la instancia, recibe `u` como primer argumento |
| `User.greet(u)` | equivalente, pasando `u` a mano |
| `User.greet()` | función cruda, recibe lo que pases como primer argumento (puede fallar si no pasas nada) |

Si el método no declara `self` pero lo llamas desde una instancia, Python intenta bindear igual y suele dar `TypeError`.

## 2. `@classmethod` (método de clase)

Recibe la **clase** como primer argumento (`cls`), no la instancia. Se puede invocar desde la clase o desde una instancia, y en ambos casos `cls` es la clase (o subclase) que lo invocó.

```python
class User:
    @classmethod
    def desde_dict(cls, data):
        return cls(**data)

class Admin(User):
    pass

User.desde_dict({...})    # cls = User
Admin.desde_dict({...})   # cls = Admin  -> respeta subclases
```

Usos:
- Factory methods (constructores alternativos, ya que Python no tiene overloading de `__init__`).
- Preservar polimorfismo en subclases.
- Acceder o modificar estado a nivel de clase (`cls.atributo`).

No es un genérico. `cls` es un valor en runtime (la clase misma), no una parametrización de tipos. Los genéricos en Python (`typing.Generic`, `TypeVar`) son ortogonales y solo afectan al type checker.

## 3. `@staticmethod` (método estático)

No recibe nada implícito (ni instancia ni clase). Se comporta igual sin importar si se invoca desde la clase o desde la instancia.

```python
class User:
    @staticmethod
    def es_valido(nombre: str) -> bool:
        return len(nombre) > 0

User.es_valido("ana")   # ok
u.es_valido("ana")      # ok, mismo comportamiento
```

Sirve para declarar métodos utilitarios que viven en la clase por organización, pero que no dependen de instancia ni clase. No aporta rendimiento; es una cuestión semántica.

## Diferencia entre los tres

| Tipo | Primer argumento implícito | Recibe instancia | Recibe clase |
|------|----------------------------|------------------|--------------|
| Sin decorador | `self` | sí (al invocar desde instancia) | no |
| `@classmethod` | `cls` | no | sí |
| `@staticmethod` | ninguno | no | no |

Regla práctica:
- Necesitas la instancia -> método normal.
- Necesitas la clase sin instanciar -> `@classmethod`.
- No necesitas ni instancia ni clase -> `@staticmethod` o función a nivel de módulo.

## Atributos de clase vs de instancia

Atributo definido en el cuerpo de la clase (fuera de `__init__`): vive en la clase, compartido entre instancias, pero **puede ser sombreado** por una instancia. No es "estático" en el sentido de Java.

```python
class Contador:
    total = 0                # atributo de clase

    def __init__(self):
        self.id = 1          # atributo de instancia
```

Resolución en `objeto.atributo`: instancia -> clase -> clases base (MRO).

```python
c1 = Contador()
c2 = Contador()

c1.total = 10         # crea atributo de INSTANCIA, no modifica la clase
print(c1.total)       # 10
print(c2.total)       # 0
print(Contador.total) # 0
```

Para modificar el atributo de clase hay que hacerlo explícitamente sobre la clase o vía `cls` en un `@classmethod`:

```python
Contador.total = 5
# o
@classmethod
def incrementar(cls):
    cls.total += 1
```

Cuidado con atributos de clase mutables (listas, dicts) usados como default: se comparten entre todas las instancias y su modificación afecta a todas.

```python
class Malo:
    items = []           # compartido
    def add(self, x):
        self.items.append(x)
```

Correcto:

```python
class Bien:
    def __init__(self):
        self.items = []
```
```