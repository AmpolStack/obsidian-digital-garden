---
estado: seed
tags:
  - stack/backend
  - type/concept
created: 2025-10-03
updated: 2026-04-06
---

### 🔹 Interfaces funcionales básicas (`java.util.function`)

- **`Predicate<T>`** – recibe un argumento y devuelve `boolean`.
    
    - Variantes:
        
        - `BiPredicate<T,U>`
            
        - `IntPredicate`, `LongPredicate`, `DoublePredicate`
            
- **`Function<T,R>`** – recibe un argumento y devuelve un resultado.
    
    - Variantes:
        
        - `BiFunction<T,U,R>`
            
        - `UnaryOperator<T>` (especialización de `Function<T,T>`)
            
        - `BinaryOperator<T>` (especialización de `BiFunction<T,T,T>`)
            
        - Primitivos: `IntFunction<R>`, `LongFunction<R>`, `DoubleFunction<R>`, `ToIntFunction<T>`, `ToLongFunction<T>`, `ToDoubleFunction<T>`, `IntToLongFunction`, `IntToDoubleFunction`, `LongToIntFunction`, `LongToDoubleFunction`, `DoubleToIntFunction`, `DoubleToLongFunction`
            
- **`Consumer<T>`** – recibe un argumento y no devuelve nada (`void`).
    
    - Variantes:
        
        - `BiConsumer<T,U>`
            
        - `IntConsumer`, `LongConsumer`, `DoubleConsumer`
            
        - `ObjIntConsumer<T>`, `ObjLongConsumer<T>`, `ObjDoubleConsumer<T>`
            
- **`Supplier<T>`** – no recibe argumentos y devuelve un resultado.
    
    - Variantes:
        
        - `BooleanSupplier`, `IntSupplier`, `LongSupplier`, `DoubleSupplier`
            

---

### 🔹 Otras interfaces funcionales útiles

- **`Runnable`** – no recibe ni devuelve nada.
    
- **`Callable<V>`** – no recibe nada, devuelve un valor (y puede lanzar excepciones).
    
- **`Comparator<T>`** – compara dos objetos (`compare(T o1, T o2)`).
    

---

### 🔹 Resumen visual rápido

|Categoría|Ejemplo principal|Variantes comunes|
|---|---|---|
|Predicados|`Predicate<T>`|`BiPredicate`, `IntPredicate`, etc.|
|Funciones|`Function<T,R>`|`BiFunction`, `UnaryOperator`, `BinaryOperator`, + primitivas|
|Consumidores|`Consumer<T>`|`BiConsumer`, `ObjIntConsumer`, etc.|
|Proveedores|`Supplier<T>`|`BooleanSupplier`, `IntSupplier`, etc.|
|Otros básicos|`Runnable`, `Callable`, `Comparator`|—|

---

¿Quieres que te prepare un **diagrama/tabla completa** con **todas las interfaces funcionales de `java.util.function`** (con jerarquía y ejemplos de uso), o prefieres solo la lista simple como referencia rápida?