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
#### Módulos compartidos[#](https://docs.nestjs.com/modules#shared-modules)

En Nest, los módulos son **singletons** de forma predeterminada, por lo que puedes compartir la misma instancia de cualquier proveedor entre varios módulos.

![](https://docs.nestjs.com/assets/Shared_Module_1.png)

Cada módulo es automáticamente un **módulo compartido**: una vez creado, puede ser reutilizado por cualquier otro módulo. Supongamos que desea compartir una instancia`CatsService` entre varios otros módulos. Para ello, primero **exporte** el`CatsService` proveedor agregándolo a la matriz del módulo`exports`:

```ts
// gatos.módulo.ts
import { Module } from '@nestjs/common';
import { CatsController } from './cats.controller.js';
import { CatsService } from './cats.service.js';

@Module({
  controllers: [CatsController],
  providers: [CatsService],
  exports: [CatsService],
})
export class CatsModule {}
```

Cualquier módulo que importe`CatsModule` ahora tiene acceso`CatsService` y comparte la misma instancia con todos los demás módulos que lo importan.

Registrarse`CatsService` directamente en cada módulo que lo necesite también funcionaría, pero cada módulo obtendría entonces su propia instancia separada del servicio. Varias instancias aumentan el uso de memoria y pueden provocar un comportamiento inesperado, como un estado inconsistente si el servicio mantiene un estado interno.

Encapsularlo`CatsService` en un módulo y`CatsModule` exportarlo garantiza que cada módulo que lo importa`CatsModule` reutilice la misma instancia. Esto reduce el consumo de memoria y hace que el comportamiento sea más predecible, porque el estado y los recursos compartidos se gestionan en un solo lugar. Compartir servicios de manera eficiente en toda la aplicación es uno de los beneficios clave de la modularidad y la inyección de dependencias.