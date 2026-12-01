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
El middleware es una función que se llama **antes** del controlador de ruta. Las funciones de middleware tienen acceso a los objetos de [solicitud](https://expressjs.com/en/4x/api.html#req) y [respuesta](https://expressjs.com/en/4x/api.html#res), y a la`next()` función de middleware en el ciclo de solicitud-respuesta de la aplicación. La siguiente función de middleware se denota comúnmente mediante una variable llamada .`next`

![](https://docs.nestjs.com/assets/Middlewares_1.png)

Implementas middleware Nest personalizado como función o como clase con el`@Injectable()` decorador. Una clase debe implementar la`NestMiddleware` interfaz, mientras que una función no tiene requisitos especiales. Comencemos implementando una clase de middleware simple.

```typescript
// registrador.middleware.ts
import { Injectable, NestMiddleware } from '@nestjs/common';
import type { Request, Response, NextFunction } from 'express';

@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    console.log('Request...');
    next();
  }
}
```

