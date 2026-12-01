---
banner: https://miro.medium.com/v2/resize:fit:4800/format:webp/0*mxX7vfPgKke5d3fV.png
status: seed
tags:
  - type/concept
author: Heyther
created: "2026-11-24"
updated: "2026-11-24"
banner_position: 34
---
La CLI crea un`project-name` directorio, instala las dependencias, genera algunos archivos repetitivos y completa un`src/` directorio con varios archivos principales.

![[Pasted image 20261124212421.png]]

La siguiente tabla describe estos archivos principales:

|                          |                                                                                                             |
| ------------------------ | ----------------------------------------------------------------------------------------------------------- |
| `app.controller.ts`      | Un controlador básico con una sola ruta.                                                                    |
| `app.controller.spec.ts` | Las pruebas unitarias para el controlador.                                                                  |
| `app.module.ts`          | El módulo raíz de la aplicación.                                                                            |
| `app.service.ts`         | Un servicio básico con un único método.                                                                     |
| `main.ts`                | El archivo de entrada de la solicitud. Se utiliza`NestFactory` para crear una instancia de aplicación Nest. |

El archivo`main.ts` contiene una función asíncrona que **inicia** la aplicación:

**principal.ts**
```typescript

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
```

Para crear una instancia de aplicación Nest, utilice`NestFactory` from`@nestjs/core` , que expone algunos métodos para este propósito. El`create()` método devuelve un objeto de aplicación que implementa la`INestApplication` interfaz. Los métodos de este objeto se describen en los siguientes capítulos. En el`main.ts` ejemplo anterior, la aplicación inicia un oyente HTTP y espera solicitudes HTTP entrantes.

La estructura del proyecto generada por Nest CLI fomenta la convención de mantener cada módulo en su propio directorio dedicado.