---
status: evergreen
tags: [type/reference, type/architecture]
created: 2026-11-15
updated: 2026-11-15
banner: https://i.pinimg.com/1200x/9e/94/78/9e94780eb24b85222fdc2d2ac4998890.jpg
---
## Especificación
Este es un estándar propuesto por [[arc42]], como una alternativa al clásico [[modelo C4]], en el se elaboran 3 conceptos fundamentales sobre los cuales está descrita su especificación.
- [[Cajas negras]]
- [[Cajas Blancas]]
- [[Niveles]]

### Formato
Por lo general, [[arc42]] no define un lenguaje marcado o herramientas validas para usar en su modelo, permite *archiMate*, *BPMN*, *UML*... etc.

Se recomienda debajo de los diagramas incluir explicaciones o cosas que no son fáciles de comunicar o que directamente no se comunican en el gráfico, además de una tabla sencilla del siguiente tipo para ser más especificos respecto a los elementos que participan.

| Nombre         | Responsabilidad |
|----------------|-----------------|
| <caja negra 1> |  <Texto>        |
| <caja negra 2> |  <Texto>        |
También se recomienda incluir más columnas si es necesario o lo prefiere por norma de estilo.

| Nombre | Responsabilidad | Interfaces | Código                                                 |                                |
|--------|-----------------|------------|--------------------------------------------------------|--------------------------------|
|        | <caja negra 1>  |  <Texto>   | ¿Cuáles son las principales interfaces de este bloque? | ¿Dónde se encuentra el código? |
|        | <caja negra 2>  |  <Texto>   | —”—                                                    | —”—                            |
