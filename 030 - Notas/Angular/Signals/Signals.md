---
status: seed
tags:
  - stack/frontend
  - type/moc
created: 2025-05-17
updated: 2026-04-06
---

En [[Angular]] se reconoce una ***Signal*** cómo un valor calculado el cual notifica a sus implementaciones siempre que esta cambie.

## Writable & Computed
Las ***signals*** escribibles, es decir, que no dependen de ninguna otra variable para su valor se definen por el objeto `WritableSignal<T>`, sin embargo, si una ***signal*** depende de otra se define cómo computada, bajo el objeto `Signal<T>`.

```ts
import { signal, computed } from '@angular/core'

let firstName : WritableSignal<string> = signal('Jhon');
let lastName : WritableSignal<string> = signal('Doe');
let completeName : Signal<string> = computed(() => ´Mr. ${firstName()} ${lastName()}´);
```

## Mutability
Las variables definidas cómo signal no se pueden llamar directamente, se tienen que llamar por medio de sus ***getters***
por ello `firstName()` se llama cómo método.

Así mismo no se puede definir su valor directamente, estos se desarrollan mediante métodos cómo `set()` y `update()`.

```ts
firstName.set('Rice');
lastName.update((currentValue) => currentValue + 'chi');

// Now is: 'Mr. Rice Doechi'
console.log(completeName());
```

 sin embargo los objetos computados no son mutables, pues su valor depende enteramente de otros signals en su definición. Más aún así se tienen que llamar por medio de ***getters***.

> Una `Signal<T>` es siempre lazy, hasta que no cambie la señal en la que está basada se recalculará y guardará en caché para próximas llamadas.


## Effects
Funciones que se ejecutan siempre que los signals utilizados dentro del mismo cambien

```ts
effect(() => {
	console.log(`The current firstName is ${firstName()}`)
});
```

> Un ***effect*** solo puede ser creado en un contexto de inyección, por lo que normalmente se crean en el constructor, o pasando un `Injector` cómo parámetro.

Si es necesario que alguno de los ***signals*** no sea tomado en cuenta, se puede ignorar con el método `untracked()`.

```ts
effect(() => {
	console.log(`The current firstName is ${firstName()} ${untracked(lastName())}`)
});
```

Este método también recibe callbacks, los cuales en caso de tener operaciones intercedidas por signals ignorará su ejecución en caso de cambios.

## Cleaning Signals
Para operaciones asíncronas que involucren signals es necesario cancelar la suscripción de escucha a los ***effects***, y para esta operación el mismo recibe opcionalmente una función de `onCleanup` que se ejecutará en labor de limpieza.

```ts
effect((onCleanup) => {
  const user = currentUser();
  const timer = setTimeout(() => {
    console.log(`1 second ago, the user became ${user}`);
  }, 1000);
  onCleanup(() => {
    clearTimeout(timer);
  });
});
```