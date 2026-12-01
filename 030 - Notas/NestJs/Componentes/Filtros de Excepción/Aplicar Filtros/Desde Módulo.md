---
banner: https://miro.medium.com/v2/resize:fit:4800/format:webp/0*mxX7vfPgKke5d3fV.png
status: seed
tags:
  - type/concept
  - stack/backend
author: Heyther
created: "2026-11-30"
updated: "2026-11-30"
banner_position: 34
---
Se utilizan filtros de alcance global en toda la aplicación, para cada controlador y cada controlador de ruta. En términos de inyección de dependencias, los filtros globales registrados desde fuera de cualquier módulo (con`useGlobalFilters()` , como en el ejemplo anterior) no pueden inyectar dependencias, ya que esto sucede fuera del contexto de cualquier módulo. Para resolver esto, puede registrar un filtro de alcance global **directamente desde cualquier módulo** utilizando la siguiente construcción:

```typescript
// aplicación.módulo.ts
import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';

@Module({
  providers: [
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
  ],
})
export class AppModule {}
```

> **Sugerencia:** Cuando se utiliza este enfoque para realizar la inyección de dependencia para el filtro, el filtro es global independientemente del módulo en el que se emplee esta construcción. Regístrelo en el módulo donde está definido el filtro (`HttpExceptionFilter`en el ejemplo anterior). Además,`useClass` no es la única forma de registrar un proveedor personalizado. Obtenga más información sobre [proveedores personalizados](https://docs.nestjs.com/fundamentals/custom-providers).

> **Sugerencia**Las excepciones lanzadas desde el m[iddleware](https://docs.nestjs.com/middleware#error-handling) también son procesadas por la capa de excepciones. Debido a que el middleware se ejecuta antes de seleccionar un controlador de ruta, solo se aplican filtros de excepción globales ( o ). No se invocan enlaces con alcance de método ni de controlador. `app.useGlobalFilters()``APP_FILTER``@UseFilters()`