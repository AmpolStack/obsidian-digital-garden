---
status: seed
tags:
  - stack/frontend
  - type/concept
created: 2026-01-11
updated: 2026-10-20
---

## :host
dentro del decorador `@Component` en [[Components]] se puede invocar la propiedad `host`, la cual permite manipular propiedades CSS con variables, así mismo también permite manipular HTML
Ejemplo:
```ts
@Component({
  selector: 'app-my-component',
  template: '...',
  host: {
    '[style.color]': 'textColor',        // ✅ Dinámico 
    '[style.font-size.px]': 'fontSize',  // ✅ Dinámico
    '(click)': 'onClick()',              // ✅ Event listeners
    '[class.active]': 'isActive'         // ✅ Clases dinámicas
  }
})
export class MyComponent {
  textColor = 'blue';
  fontSize = 16;
  isActive = false;
}
```

> Este ejemplo es valido, sin embargo los estilos definidos en estas etiquetas pueden llevar a problemas de **especificidad**

Para implementar el decorador sin problemas de **especificidad** se recomienda el uso de variables de la siguiente forma: 
```ts
@Component({
  template: `<div class="dynamic-element">Contenido</div>`,
  styles: [`
    .dynamic-element {
      color: var(--dynamic-color, blue);
      background: var(--dynamic-bg, white);
    }
  `],
  host: {
    '[style.--dynamic-color]': 'currentColor',
    '[style.--dynamic-bg]': 'currentBg'
  }
})
export class MyComponent {
  currentColor = 'red';
  currentBg = 'yellow';
  
  changeColor() {
    this.currentColor = '#' + Math.floor(Math.random()*16777215).toString(16);
  }
}
```
