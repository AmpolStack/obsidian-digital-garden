---
estado: semilla
tags:
- stack/frontend
- tipo/concepto
created: 2026-01-11
updated: 2026-10-20
---

Relacionado a [[Components]]
## [Resumen](https://angular.dev/guide/components/lifecycle#summary)

| **Fase**                 | **Método**                                                                                      | **Resumen**                                                                                                                                                                      |
| ------------------------ | ----------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Creación                 | `constructor`                                                                                   | [Constructor de clase JavaScript estándar](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Classes/constructor) . Se ejecuta cuando Angular instancia el componente. |
| Cambiar<br><br>Detección | `ngOnInit`                                                                                      | Se ejecuta una vez después de que Angular haya inicializado todas las entradas del componente.                                                                                   |
| `ngOnChanges`            | Se ejecuta cada vez que las entradas del componente han cambiado.                               |                                                                                                                                                                                  |
| `ngDoCheck`              | Se ejecuta cada vez que se comprueba este componente para los cambios.                          |                                                                                                                                                                                  |
| `ngAfterContentInit`     | Se ejecuta una vez después de la del componente _contenido_ ha sido inicializado.               |                                                                                                                                                                                  |
| `ngAfterContentChecked`  | Se ejecuta cada vez que se ha verificado el contenido de este componente para detectar cambios. |                                                                                                                                                                                  |
| `ngAfterViewInit`        | Se ejecuta una vez después de la del componente _ver_ ha sido inicializado.                     |                                                                                                                                                                                  |
| `ngAfterViewChecked`     | Se ejecuta cada vez que la vista del componente se ha verificado para los cambios.              |                                                                                                                                                                                  |
| Renderizado              | `afterNextRender`                                                                               | Corre una vez la próxima vez que **todo** los componentes se han representado en el DOM.                                                                                         |
| `afterEveryRender`       | Corre cada vez **todo** los componentes se han representado en el DOM.                          |                                                                                                                                                                                  |
| Destrucción              | `ngOnDestroy`                                                                                   | Se ejecuta una vez antes de que el componente se destruya.                                                                                                                       |

 
 ## [Orden de ejecución](https://angular.dev/guide/components/lifecycle#execution-order)
Los siguientes diagramas muestran el orden de ejecución de los ganchos de ciclo de vida de Angular.

![[Pasted image 20250529180210.png]]

### [Durante la inicialización](https://angular.dev/guide/components/lifecycle#during-initialization)

![[Pasted image 20250529180244.png]]
### [Actualizaciones posteriores](https://angular.dev/guide/components/lifecycle#subsequent-updates)

### [Ordenar con directivas](https://angular.dev/guide/components/lifecycle#ordering-with-directives)

