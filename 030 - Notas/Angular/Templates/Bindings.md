---
status: seed
tags:
  - stack/frontend
  - type/concept
created: 2026-01-11
updated: 2026-10-20
---

En [[Angular]] y sobre todo en el contexto de los [[Components]], los bindings son una herramienta totalmente usual, define cómo se relaciona el [[Typescript]] con el HTML y CSS.

Hay básicamente 3 tipos:
1. **De variable a propiedad**: Se realiza por medio de la notación `[AttributeName]`, relaciona una variable con una propiedad HTML, en donde la variable puede definir el valor de la propiedad, más no al revés, ejemplo: 
```ts
<!-- Bind the `value` property on the `MyListbox` component instance. -->
<my-listbox [value]="mySelection" />
```

 2. **De propiedad a variable**: Se realiza por medio de la notación `(AttributeName)`, relaciona el valor de una propiedad y lo asigna a una variable, sin embargo la variable no puede alterar el valor de la propiedad, ejemplo:
```ts
<input (input)="variable = $event.target.value">
```
```ts
@Component({
  template: `
    <input type="text" (keyup)="updateField($event)" />
  `,
  ...
})
export class AppComponent {
  updateField(event: KeyboardEvent): void {
    console.log(`The user pressed: ${event.key}`);
  }
}
```

3. **Bidireccional**: Se realiza mediante la notación `[(AttributeName)]`, relaciona la propiedad y la variable, y define que ambos pueden cambiar el valor del otro, ejemplo:
```ts
<input [(ngModel)]="miVariable">
```

