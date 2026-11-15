---
status: seed
tags:
  - stack/frontend
  - type/concept
created: 2026-01-11
updated: 2026-10-20
---

Los [[Components]] tienen varios ámbitos de selección, de acuerdo a las necesidades del entorno, si se requiere definir un componente totalmente customizado, si se requiere extender el comportamiento de un tag mediante los mismos mediante sus propiedades.

## [Tipos de selectores](https://angular.dev/guide/components/selectors#types-of-selectors)

Angular admite un subconjunto limitado de [tipos básicos de selectores CSS](https://developer.mozilla.org/docs/Web/CSS/CSS_Selectors) en selectores de componentes:

| **Tipo selector**     | **Descripción**                                                                                                         | **Ejemplos**                  |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------- | ----------------------------- |
| Selector de tipo      | Se llama al componente desde otros si su nombre está contenido en un tag                                                | `profile-photo`               |
| Selector de atributos | Coincide con elementos basados en la presencia de un atributo HTML y, opcionalmente, un valor exacto para ese atributo. | `[dropzone]` `[type="reset"]` |
| Selector de clase     | Coincide con elementos basados en la presencia de una clase CSS.                                                        | `.menu-item`                  |

## Pseudo-clase :not
Clase compatible para los selectores, se expresa para restringir los elementos en los que puede actuar el componente.

```ts
@Component({
  selector: '[dropzone]:not(textarea)',
  ...
})
export class DropZone { }
```

## Combinación de selectores
se puede iterar entre multiples selectores de selección para llamar los componentes, sea no solo con llamadas a propiedad, si no con parámetros también.

```ts
selector: 'button[type="reset"]'
```

y varios con:

```ts
selector: 'drop-zone, [dropzone]'
```


> Según la especificación si se desea extender un elemento se recomienda incluir siempre una propiedad


```ts
selector: 'button[yt-upload]'
```
