---
status: seed
tags:
  - stack/frontend
  - type/concept
created: 2026-01-11
updated: 2026-11-12
---

El uso del DOM dentro de los [[Components]] se realiza desde el [[Angular]]-way con el API DOM, la cual se lleva a cabo con el [[Injectable & Inject]] sentencia, con el objeto  `ElementRef` el cual devuelve la referencia del componente en el que se inyecta

> Recordar que [[Injectable & Inject]] se deben llamar en el contexto del `Constructor`

Desde [[Angular]] se recomienda su uso dentro de  `afterEveryRender` y  `afterNextRender`, lo cual asegura que desde el primer momento no va retornar ningún error en el acceso de sus propiedades.

Ejemplo:

```ts
@Component({...})
export class ProfilePhoto {
  constructor() {
    const elementRef = inject(ElementRef);
    afterEveryRender(() => {
      // Focus the first input element in this component.
      elementRef.nativeElement.querySelector('input')?.focus();
    });
  }
}
``` 
