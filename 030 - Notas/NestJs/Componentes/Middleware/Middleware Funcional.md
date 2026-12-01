---
banner: https://miro.medium.com/v2/resize:fit:4800/format:webp/0*mxX7vfPgKke5d3fV.png
status: seed
tags:
  - type/concept
  - stack/backend
author: Heyther
created: 2026-11-29
updated: 2026-11-29
banner_position: 34
---
La`LoggerMiddleware` clase que hemos estado usando es mínima: no tiene miembros, ni métodos adicionales, ni dependencias. Un middleware como este se puede definir como una función simple en lugar de una clase. Este tipo de middleware se llama **middleware funcional**. Convirtamos el middleware del registrador de una clase a una función para ilustrar la diferencia:

```typescript
// registrador.middleware.ts
import type { Request, Response, NextFunction } from 'express';

export function logger(req: Request, res: Response, next: NextFunction) {
  console.log('Request...');
  next();
}
```

Luego úselo dentro de`AppModule`:

```typescript
// aplicación.módulo.ts
consumer
  .apply(logger)
  .forRoutes(CatsController);
```

> *Considere utilizar **middleware funcional** siempre que su middleware no necesite ninguna dependencia.