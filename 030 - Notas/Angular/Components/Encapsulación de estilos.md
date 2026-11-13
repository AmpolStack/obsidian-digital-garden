---
estado: semilla
tags:
- stack/frontend
- tipo/concepto
created: 2026-01-11
updated: 2026-10-20
---

Respecto a las vistas de los [[Components]] se lleva a cabo la técnica de encapsulación de estilos, que consta de separar lógicamente los estilos del proyecto en general, de forma que estos no pueden afectar componentes padres, ni componentes hijos de forma directa.

Esto es configurable, por medio de la propiedad `encapsulation` dentro del decorador `@Component` definida con el *enum* `ViewEncapusulation`.

Las opciones de son las siguientes:

- `ViewEncapsulation.Emulated`: **Definida por defecto en todos los componentes**, se basa en una lógica simulada por el framework de una forma más "sucia".

- `ViewEncapsulation.ShadowDom`: Propiedad nueva, que aprovecha de forma nativa las nuevas funcionalidades de los navegadores, tiene mayor rendimiento a `Emulated` sin embargo no es del todo compatible con todos los navegadores y en todas las versiones.

- `ViewEncapsulation.None`: Elimina todas lógicas de encapsulación e inserta los estilos global del proyecto.

## :host
`:host` es un selector personalizado de angular el cual permite incluir estilos al propio componente en sí mismo, siendo el primer nodo del árbol en el contexto del encapsulamiento.

## :host-context
`:host-context()` es una variante de `:host` la cual solo aplica si el parámetro pasado es una clase que el host contiene

## ::ng-deep
Pseudo-clase de CSS la cual permite deshabilitar la encapsulación de Angular sobre los elementos, sin embargo está **deprecada y *Angular* no la recomienda**.
