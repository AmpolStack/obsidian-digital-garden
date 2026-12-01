---
banner: https://miro.medium.com/v2/resize:fit:4800/format:webp/0*mxX7vfPgKke5d3fV.png
status: seed
tags:
  - type/concept
author: Heyther
created: "2026-11-25"
updated: "2026-11-25"
banner_position: 34
---
En [[NestJS]], un controlador es una clase responsable de manejar peticiones entrantes y devolver respuestas. El mecanismo de **enrutamiento** determina qué controlador y qué método manejan cada petición. La documentación es explícita: para crear un controlador básico se usan clases y **decoradores**, que asocian la clase con la metadata necesaria para construir el mapa de rutas.

La clase principal debe usar el decorador `@Controller`, y puede configurarse una ruta por defecto en la clase, en el caso del ejemplo `'cats'` y en las diferentes funciones dentro de la clase, se expondrán solo aquellas que estén marcadas con un método *HTTP* desde un decorador.  Los cuales son:
- `@Get()`
- `@Post()`
- `@Put()`
- `@Delete()`
- `@Patch()`
- `@QueryMethod()`: Seguramente esperaba que fuese `@Query()` solamente, sin embargo este decorador existía incluso antes de la formalización del verbo *HTTP*, por ende para evitar solapamientos por el *Class Name*, en *Nest* se tomó la decisión de usar ese nombre.

Un ejemplo sencillo de un controlador: 

```typescript
@Controller('cats')
export class CatsController {
  @Get()
  findAll(): string {
    return 'This action returns all cats';
  }
}
```

---
## Registro de un controlador
Si bien, un [[Controlador]] puede ser valido y estar listo para su uso, [[NestJs]] no lo agrega directamente a su aparato *HTTP*, pues debe ser incluido manualmente dentro de un [[Módulo]] para ponerlo en marcha, de la siguiente forma:

```ts
//app-module.ts
import { Module } from '@nestjs/common';
import { CatsController } from './cats/cats.controller.js';

@Module({
  controllers: [CatsController],
})
export class AppModule {}

```

---
## Capacidades
Ahora, un controlador es el encargado de interactuar con el contrato *HTTP*, lo que implica que debe poseer una serie de capacidades sobre el mismo, y se desarrollarán en las siguientes notas:
- [[Código de Error]]
- [[Encabezados]]
- [[Parámetros de Ruta]]
- [[Parámetros de consulta]]
- [[Solicitud de Body]]
- [[Objetos nativos y externos HTTP]]
- [[Enrutado de subdominios]]

