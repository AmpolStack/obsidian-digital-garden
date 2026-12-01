---
status: seed
tags: [type/concept]
created: 2026-11-24
updated: 2026-11-24
banner: https://miro.medium.com/v2/resize:fit:4800/format:webp/0*mxX7vfPgKke5d3fV.png
author: Heyther
banner_position: 34
---
Desde la documentación, cuando se refiere a plataformas, hace referencia a una [[Relación Aplicaciones y HTTP#Interfaz HTTP (contrato)|Interfaz HTTP]] como pueden ser las `PSR` en *PHP*, lo que permite seleccionar con qué interfaz va interactuar la aplicación de [[NestJs]] para con sus controladores.

[[NestJs]] está diseñado para ser independiente de la plataforma. La independencia de la plataforma le permite crear partes lógicas reutilizables que pueden usarse en varios tipos diferentes de aplicaciones. Nest puede funcionar con cualquier marco HTTP Node.js una vez que se crea un adaptador para él. Se admiten tres plataformas HTTP de forma inmediata: Express, Fastify y el módulo integrado en Node.js. 

| Plataforma         | Descripción                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `platform-express` | [](https://expressjs.com/)Express es un conocido marco web minimalista para Node.js. Es una biblioteca probada en batalla y lista para producción con amplios recursos comunitarios. Nest utiliza el paquete`@nestjs/platform-express` de forma predeterminada, por lo que no es necesaria ninguna configuración.                                                                                                                                                             |
| `platform-fastify` | [Fastify](https://www.fastify.io/) es un marco de alto rendimiento y bajos gastos generales centrado en la eficiencia y la velocidad. Para saber cómo usarlo, consulte [Adaptador Fastify](https://docs.nestjs.com/http/performance#fastify-adapter).                                                                                                                                                                                                                         |
| `platform-node`    | `NodeAdapter`Ejecuta Nest directamente en el`node:http` módulo de Node.js y es el más rápido de los tres. Sus objetos de solicitud y respuesta vienen con ayudantes de estilo Express, por lo que la mayoría del middleware Express funciona con ellos. Lo recomendamos a partir de la versión 12.3 y se convertirá en el valor predeterminado en la versión 13. Para saber cómo usarlo, consulte [Adaptador de nodo](https://docs.nestjs.com/http/performance#node-adapter). |

Cada plataforma expone su propia interfaz de aplicación:`NestExpressApplication` ,`NestFastifyApplication` , y`NestNodeApplication` , respectivamente.

Cuando pasa un tipo al`NestFactory.create()` método, como en el siguiente ejemplo, el`app` objeto expone métodos que solo están disponibles en esa plataforma. No es necesario especificar un tipo **a menos** que desee acceder a la API de la plataforma subyacente.

```typescript

const app = await NestFactory.create<NestExpressApplication>(AppModule);
```

##### Usando el adaptador Node[#](https://docs.nestjs.com/first-steps#using-the-node-adapter)

A partir de la versión v12.3, recomendamos ejecutar nuevas aplicaciones en el adaptador Node. Aún no es el valor predeterminado, así que instale el paquete:

```bash

$ npm i --save @nestjs/platform-node
```

Luego pase una`NodeAdapter` instancia`NestFactory.create()` en el`main.ts` archivo:

```typescript
// principal.ts
import { NestFactory } from '@nestjs/core';
import { NestNodeApplication, NodeAdapter } from '@nestjs/platform-node';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create<NestNodeApplication>(
    AppModule,
    new NodeAdapter(),
  );
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
```

Nada más en la aplicación cambia: los controladores, proveedores y la mayoría del middleware Express funcionan tal como están. Consulte [Adaptador de nodo](https://docs.nestjs.com/http/performance#node-adapter) para conocer los pocos lugares en los que se diferencia de Express.

La prueba de extremo a extremo que generó la CLI (`test/app.e2e-spec.ts`) crea su propia aplicación, que se ejecuta en Express a menos que pase un adaptador. Pase también a su llamada, para que la prueba se ejecute en el mismo adaptador que la aplicación.`new NodeAdapter() createNestApplication()`