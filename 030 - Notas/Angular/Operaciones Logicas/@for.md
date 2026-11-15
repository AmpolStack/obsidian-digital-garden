---
status: seed
tags:
  - stack/frontend
  - type/concept
created: 2025-05-30
updated: 2026-04-06
---

Se puede recorrer un `Iterable<>` con la sentencia `@for`, de la siguiente manera:
```ts
@for (item of items; track item.id) {
  {{ item.name }}
}
```

> Esta sentencia no acepta `continue` o `break`

`track` es una sentencia que aumenta en gran medida la optimización de [[Angular]] para con los Nodos de HTML, permite identificar un elemento cómo único, existe dos cosas importantes:
1. Si los elementos de la lista tienen un identificador único, cómo `id` o `uuid`, estos deben incluirse en el `track`.
2. Si la lista es estática, y no va cambiar, se recomienda la sentencia `$index`.
3. Si bien no es obligatorio usar `track`, se recomienda incluirlo **siempre**.
4. Si no se incluye ningún `track`, angular por defecto hará consultas con un  `===`, por lo cual es más ineficiente.

## Sentencias contextuales

| Variable | Meaning                                                               |
| -------- | --------------------------------------------------------------------- |
| `$count` | Devuelve el total de elementos en el `Iterable`                       |
| `$index` | Devuelve el índice actual del elemento                                |
| `$first` | Devuelve `true` si es el primer elemento, y `false` si no lo es       |
| `$last`  | Devuelve `true` si es el último elemento, y `false` si no lo es       |
| `$even`  | Devuelve `true` si el index es un numero par, y `false` si no lo es   |
| `$odd`   | Devuelve `true` si el index es un numero impar, y `false` si no lo es |

**ejemplo**:
```ts
@for (item of items; track item.id; let idx = $index, e = $even) {
  <p>Item #{{ idx }}: {{ item.name }}</p>
}
```

## Sentencia @empty
La sentencia `@empty` se ejecuta solo si el `Iterable` no tiene ningún elemento.
Ejemplo:
```ts
@for (item of items; track item.name) {
  <li> {{ item.name }}</li>
} @empty {
  <li aria-hidden="true"> There are no items. </li>
}
```
