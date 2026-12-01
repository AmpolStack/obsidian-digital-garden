---
banner: https://miro.medium.com/v2/resize:fit:4800/format:webp/0*mxX7vfPgKke5d3fV.png
status: seed
tags:
  - type/concept
  - stack/backend
author: Heyther
created: "2026-11-29"
updated: "2026-11-29"
banner_position: 34
---
#### Módulos de funciones[#](https://docs.nestjs.com/modules#feature-modules)

En nuestro ejemplo, están estrechamente relacionados y sirven al mismo dominio de aplicación, por lo que tiene sentido agruparlos en un módulo de funciones. Un módulo de funciones organiza el código para una función específica, lo que mantiene los límites claros. Esto se vuelve más importante a medida que la aplicación o el equipo crecen y se alinea con los principios SOLID.`CatsController``CatsService`[](https://en.wikipedia.org/wiki/SOLID)

A continuación, crearemos un`CatsModule` que agrupe el controlador y el servicio:

```typescript
// gatos/gatos.module.ts
import { Module } from '@nestjs/common';
import { CatsController } from './cats.controller.js';
import { CatsService } from './cats.service.js';

@Module({
  controllers: [CatsController],
  providers: [CatsService],
})
export class CatsModule {}
```

> **Sugerencia:** Para crear un módulo con la CLI, ejecute`$ nest g module cats` .

Arriba, definimos`CatsModule` el`cats.module.ts` archivo y movimos todo lo relacionado con él al`cats` directorio. El último paso es importar este módulo al módulo raíz (`AppModule`, definido en el`app.module.ts` archivo):

```typescript
// aplicación.módulo.ts
import { Module } from '@nestjs/common';
import { CatsModule } from './cats/cats.module.js';

@Module({
  imports: [CatsModule],
})
export class AppModule {}
```

La estructura del directorio ahora se ve así:
![[Pasted image 20261129002603.png]]