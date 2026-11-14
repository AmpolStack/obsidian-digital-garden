---
estado: seed
tags:
  - stack/frontend
  - type/concept
created: 2025-05-30
updated: 2026-04-06
---

Se determina la sentencia `@if` dentro de [[Angular]] HTML, cómo una operación lógica que se ejecuta en el runtime de angular, y se compila a lógica clásica en javascript, sigue la siguiente sintaxis básica:
```ts
@if (a > b) {
  <p>{{a}} is greater than {{b}}</p>
}
``` 
Así mismo, esta puede definir el resultado de las operaciones con un Alias:
```ts
@if (user.profile.settings.startDate; as startDate) {
  {{ startDate }}
}
```
> Util en cuanto el resultado venga de operaciones con mucho texto de por medio, cómo en el ejemplo

Así mismo, esta funcionalidad acepta `@else-if` y `@else`
```ts
@if (a > b) {
  {{a}} is greater than {{b}}
} @else if (b > a) {
  {{a}} is less than {{b}}
} @else {
  {{a}} is equal to {{b}}
}
```
