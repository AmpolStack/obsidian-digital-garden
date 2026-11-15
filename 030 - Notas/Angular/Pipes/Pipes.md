---
status: seed
tags:
  - stack/frontend
  - type/moc
created: 2025-05-30
updated: 2026-04-06
---

En [[Angular]], y dentro del contexto de la [[Components Composition]], las estructuras definidas cómo `Pipes` son entes de transformación, que permiten cambiar el tipo o el formato de una variable definida para con las *Views*.

Ejemplo:
```ts
import { Pipe, PipeTransform } from '@angular/core';
@Pipe({
  name: 'myCustomTransformation',
})
export class MyCustomTransformationPipe implements PipeTransform {
  transform(value: string): string {
    return `My custom transformation of ${value}.`
  }
}
```

Y su uso:

```html
<div>
	<p>{{ name | MyCustomTransformationPipe }}</p>
</div>
```

Lo cual en ultimas genera en el renderizado (si name = "Juan"):

```html
<div>
	<p>My custom transformation of Juan</p>
</div>
```

## Pipe con parametros
Para agregar parámetros al Pipe se debe hacer incluyendo los mismos dentro de la llamada a `transform()`, y se envían por medio de `:`, ejemplo:

```ts
import { Pipe, PipeTransform } from '@angular/core';
@Pipe({
  name: 'myCustomTransformation',
})
export class MyCustomTransformationPipe implements PipeTransform {
  transform(value: string, format: string): string {
    let msg = `My custom transformation of ${value}.`
    if (format === 'uppercase') {
      return msg.toUpperCase()
    } else {
      return msg
    }
  }
}
```

ejemplo de su uso:
```html
<p>The event will occur at {{ scheduledOn | MyCustomTransformationPipe:'uppercase' }}.</p>
```

## [Tubos Incorporados](https://angular.dev/guide/templates/pipes#built-in-pipes)

Angular incluye un conjunto de tuberías incorporadas en el `@angular/common` paquete:

|Nombre|Descripción|
|---|---|
|[`AsyncPipe`](https://angular.dev/api/common/AsyncPipe)|Lea el valor de a `Promise` o un RxJS `Observable`.|
|[`CurrencyPipe`](https://angular.dev/api/common/CurrencyPipe)|Transforma un número a una cadena de moneda, formateada de acuerdo con las reglas de configuración regional.|
|[`DatePipe`](https://angular.dev/api/common/DatePipe)|Formatos a `Date` valor según reglas de la configuración regional.|
|[`DecimalPipe`](https://angular.dev/api/common/DecimalPipe)|Transforma un número en una cadena con un punto decimal, formateado de acuerdo con las reglas de configuración regional.|
|[`I18nPluralPipe`](https://angular.dev/api/common/I18nPluralPipe)|Mapas de un valor a una cadena que pluraliza el valor de acuerdo con las reglas de configuración regional.|
|[`I18nSelectPipe`](https://angular.dev/api/common/I18nSelectPipe)|Asigna una clave a un selector personalizado que devuelve un valor deseado.|
|[`JsonPipe`](https://angular.dev/api/common/JsonPipe)|Transforma un objeto a una representación de cadena a través de `JSON.stringify`, destinado a la depuración.|
|[`KeyValuePipe`](https://angular.dev/api/common/KeyValuePipe)|Transforma Objeto o Mapa en una matriz de pares de valores clave.|
|[`LowerCasePipe`](https://angular.dev/api/common/LowerCasePipe)|Transforma el texto a todas las minúsculas.|
|[`PercentPipe`](https://angular.dev/api/common/PercentPipe)|Transforma un número a una cadena porcentual, formateada de acuerdo con las reglas de configuración regional.|
|[`SlicePipe`](https://angular.dev/api/common/SlicePipe)|Crea un nuevo Array o String que contiene un subconjunto (rebanada) de los elementos.|
|[`TitleCasePipe`](https://angular.dev/api/common/TitleCasePipe)|Transforma el texto al caso del título.|
|[`UpperCasePipe`](https://angular.dev/api/common/UpperCasePipe)|Transforma el texto a todas las mayúsculas.|
