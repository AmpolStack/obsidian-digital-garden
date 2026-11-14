---
estado: seed
tags:
  - stack/frontend
  - type/concept
created: 2026-01-11
updated: 2026-10-20
---

Es un objeto que extiende de [[Signals]] definido cómo `InputSignal<T>`, el cual permite la comunicación entre [[Components]], generalmente entre padres a hijos.

> Los `Inputs` son solo usables cuando los [[Selectores en Componentes]] son o por `tags` o `directives`

Su notación se puede a través del decorador `@Input()` o del método `input()`.

Ejemplo de componente que implementa `input()`.

```ts
import {Component, input} from '@angular/core';
@Component({/*...*/})
export class CustomSlider {
  // Declare an input named 'value' with a default value of zero.
  value = input(0);
}
```

Ejemplo de llamada desde componente padre

```ts
<custom-slider [value]="50"/>
```

Si el tipo no es definido ts lo interpreta, y si no se especifica el valor inicial Ts agregará el tipo `undefined` por defecto junto a los tipos especificados

Así cómo los [[Signals]], se pueden crear computados de los [[Inputs]]

```ts
label = computed(() => `The slider's value is ${this.value()}`);
```

## Entradas requeridas 
```ts
value = input.required<number>();
```

En esta variante Typescript no incluye automáticamente `undefined` cómo tipo de dato para el valor, y generará un error de compilación si no se envía ninguna entrada.

## Configuraciones
Un `input` algunas configuraciones pasables por medio de un JSON, entre las cuales las más importantes son `transform` y `alias`.

Ejemplo:

```ts
label = input('', {transform: trimString, alias : 'sliderValue'});

function trimString(value: string | undefined): string { return value?.trim() ?? '';}
```

> El *API* incluye sus propias transformaciones, cómo `booleanAttribute` y  `numberAttribute`

De igual manera en caso de usar el decorador en lugar del método se pueden usar estas configuraciones de la siguiente forma:

```ts
@Input({transform: trimString, alias: 'sliderLabel', required : true}) label;
```

