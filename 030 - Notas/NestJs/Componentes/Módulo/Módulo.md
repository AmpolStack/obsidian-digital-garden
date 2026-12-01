---
status: seed
tags: [type/concept, stack/backend]
created: 2026-11-28
updated: 2026-11-29
banner: https://miro.medium.com/v2/resize:fit:4800/format:webp/0*mxX7vfPgKke5d3fV.png
author: Heyther
banner_position: 34
---
Basado explícitamente en [[Angular]], un modulo (identificado por el decorador `@Module()`) es un gestor de *IoC*, algo como un `IServiceCollection` de [[ASP.NET]], es decir, gestiona los componentes que forman parte de un contexto de inyección de dependencias (objetos, ciclos de vida, pipelines...etc), pero con la particularidad de anotarse como uno más de los componentes de [[NestJs]], e incluirse en otros módulos de forma iterativa, tal y como se muestra en la siguiente imagen:
![[Pasted image 20261129000609.png]]

---
## Propiedades
El`@Module()` decorador toma un único objeto con propiedades que describen el módulo:

| Propiedad     | Descripción                                                                                                                                                                                |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `providers`   | los proveedores que serán instanciados por el inyector Nest y que pueden compartirse al menos entre este módulo                                                                            |
| `controllers` | el conjunto de controladores definidos en este módulo que deben instanciarse                                                                                                               |
| `exports`     | el subconjunto`providers` que proporciona este módulo y que debería estar disponible para otros módulos que lo importen. Puede utilizar el propio proveedor o su token (el`provide` valor) |
| `imports`     | la lista de módulos importados que exportan los proveedores requeridos en este módulo (iteración)                                                                                          |

---

### Módulos

Un módulo es una clase anotada con el`@Module()` decorador. El decorador proporciona metadatos que N**est** utiliza para organizar y gestionar la estructura de la aplicación.

![](https://docs.nestjs.com/assets/Modules_1.png)

Cada aplicación Nest tiene al menos un módulo, el **módulo raíz**. Es el punto de partida a partir del cual Nest construye el gráfico de la **aplicación**, la estructura interna que Nest utiliza para resolver relaciones y dependencias entre módulos y proveedores. Una aplicación muy pequeña puede tener solo un módulo raíz, pero la mayoría de las aplicaciones tienen múltiples módulos, cada uno de los cuales encapsula un conjunto de capacidades estrechamente relacionado. Los módulos son la forma recomendada de organizar tus componentes.

El`@Module()` decorador toma un único objeto con propiedades que describen el módulo:

|   |   |
|---|---|
|`providers`|los proveedores que serán instanciados por el inyector Nest y que pueden compartirse al menos entre este módulo|
|`controllers`|el conjunto de controladores definidos en este módulo que deben instanciarse|
|`imports`|la lista de módulos importados que exportan los proveedores requeridos en este módulo|
|`exports`|el subconjunto`providers` que proporciona este módulo y que debería estar disponible para otros módulos que lo importen. Puede utilizar el propio proveedor o su token (el`provide` valor)|

Un módulo **encapsula** sus proveedores de forma predeterminada: solo puede inyectar proveedores que formen parte del módulo actual o que sean exportados explícitamente por un módulo importado. Los proveedores exportados de un módulo forman su interfaz pública o API.

#### Módulo raíz de metadatos[#](https://docs.nestjs.com/modules#root-module-from-metadata)

Una pequeña aplicación puede omitir la clase del módulo raíz y pasar sus metadatos directamente a`NestFactory.create()`:

```ts
// main.ts
import { NestFactory } from '@nestjs/core';
import { CatsController } from './cats/cats.controller.js';
import { CatsService } from './cats/cats.service.js';

const app = await NestFactory.create({
  controllers: [CatsController],
  providers: [CatsService],
});
await app.listen(process.env.PORT ?? 3000);
```

Nest se aplica a`@Module()` una clase que crea, llamada`AppModule` , por lo que el objeto toma las mismas propiedades que el decorador,`imports` incluidas, y una propiedad desconocida falla al inicio de la misma manera. y acéptalo también.`NestFactory.createApplicationContext()``NestFactory.createMicroservice()`

---

Más de módulos:
- [[Módulo de funciones]]
- [[Módulos Compartidos]]
- [[Módulo global]]
- [[Módulos dinámicos]]