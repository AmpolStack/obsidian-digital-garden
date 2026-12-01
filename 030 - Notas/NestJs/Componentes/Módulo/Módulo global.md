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
#### Módulos globales[#](https://docs.nestjs.com/modules#global-modules)

Importar el mismo conjunto de módulos a todas partes puede resultar tedioso. En Angular, están registrados en el ámbito global y, una vez definidos, están disponibles en todas partes. Nest, por el contrario, encapsula proveedores dentro del alcance del módulo: no se pueden usar los proveedores de un módulo en otro lugar sin importar primero el módulo que los encapsula.[](https://angular.dev/)`providers`

Para que un conjunto de proveedores esté disponible en todas partes de manera inmediata (por ejemplo, ayudantes o conexiones a bases de datos), haga que el módulo sea **global** con el`@Global()` decorador:

```typescript

import { Module, Global } from '@nestjs/common';
import { CatsController } from './cats.controller.js';
import { CatsService } from './cats.service.js';

@Global()
@Module({
  controllers: [CatsController],
  providers: [CatsService],
  exports: [CatsService],
})
export class CatsModule {}
```

El`@Global()` decorador hace que el módulo tenga alcance global. Registre módulos globales **solo una vez**, generalmente en el módulo raíz o central. En el ejemplo anterior, el`CatsService` proveedor está disponible en todas partes y los módulos que lo inyectan no necesitan agregarlo`CatsModule` a su`imports` matriz.

> **Advertencia: **Como se mencionó anteriormente, hacer que todo sea global **no es una buena decisión de diseño**.

Las opciones conocidas solo en tiempo de ejecución, como los valores leídos por`ConfigService` , requieren una variante asincrónica de `forRoot()` . El capítulo Módulos dinámicos cubre esto y más.