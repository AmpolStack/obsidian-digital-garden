---
estado: seed
tags:
  - stack/frontend
  - type/concept
created: 2025-05-18
updated: 2026-04-06
---

Extensión de `Signal` el cual permite la comunicación de hijos a padres, con exactamente las mismas capacidades de `input` y `output`.
Ejemplo:

1. Componente hijo

```ts
@Component({/*...*/})export class ChildComponent { counter = output<number>();

onClickButton(){
this.counter.emit(3)
}
}
```

2. Componente padre
```ts
@Component({/*...*/})
export class FatherComponent {
  let total : number = 0;
}
```

3. Html hijo
```ts
<button (click)="onClickButton()">Pressed for emmit</button>
```

4. Html padre (binding)
```ts
<ChildComponent (counter)="total"></ChildComponent>
```

> Si se llama a un método y se ocupa de usar las propiedades se hace por medio de `(variable)="method($event)"`

