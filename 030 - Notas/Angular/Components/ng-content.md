---
estado: semilla
tags:
- stack/frontend
- tipo/concepto
created: 2026-01-11
updated: 2026-10-20
---

Es una clausula que define la ubicación de los tags contenidos dentro de los [[Components]], sea de forma genérica o con selectores.
Ejemplo:

1. Component Template
```ts
<div class="card-shadow">
  <ng-content select="card-title"></ng-content>
  <div class="card-divider"></div>
  <ng-content select="card-body"></ng-content>
</div>
```

2. Father Component
```ts
<custom-card>
  <card-title>Hello</card-title>
  <card-body>Welcome to the example</card-body>
</custom-card>
```

3. Renderization
```ts
<custom-card>
  <div class="card-shadow">
    <card-title>Hello</card-title>
    <div class="card-divider"></div>
    <card-body>Welcome to the example</card-body>
  </div>
</custom-card>
```

> Si se usa el tag `ng-content` sin selector, tomará todos los elementos que no estén referenciados por ningún selector y los posicionará ahí

## Contenido Fallback
Define contenido por defecto dentro del `ng-content`, y en caso de que un componente padre agregue un tag compatible con el `ng-content` sobrescribirá el contenido por defecto.

1. In component
```ts
<div class="card-shadow"> <ng-content select="card-title">Default Title</ng-content> <div class="card-divider"></div> <ng-content select="card-body">Default Body</ng-content></div>
```

2. In father component
```ts
<custom-card> <card-title>Hello</card-title> <!-- No card-body provided --></custom-card>
```

3. When Rendered DOM
```ts
<custom-card>
  <div class="card-shadow">
    <card-title>Hello</card-title>
    <div class="card-divider"></div>
    Default Body
  </div>
</custom-card>
```

## Referenciado por alias
Si se necesita que se aplique la lógica del `ng-content` un tag diferente al definido en la propiedad `select`, se puede hacer uso de la propiedad `ngProjectAs` que recibe el selector cómo parámetro.
Ejemplo:

```ts
<custom-card> <h3 ngProjectAs="card-title">Hello</h3> <p>Welcome to the example</p></custom-card
```

En este caso al `h3` se le aplicarán las propiedades y lógica de `card-title`.

>`ngProjectAs`solo admite valores estáticos y no se puede vincular a expresiones dinámicas.

