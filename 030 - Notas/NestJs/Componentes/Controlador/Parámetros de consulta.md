---
status: seed
tags: [type/concept]
created: 2026-11-27
updated: 2026-11-27
banner: https://miro.medium.com/v2/resize:fit:4800/format:webp/0*mxX7vfPgKke5d3fV.png
author: Heyther
banner_position: 34
---
En la necesidad de capturar parámetros de consulta, *NestJs* provee los siguiente mecanismos:
- [[#1. Con el objeto nativo `@Query`|1. Con el objeto nativo `@Query`]]
		- [[#Desde un *DTO*|Desde un *DTO*]]
- [[#2. Desde el objeto `@Request()`|2. Desde el objeto `@Request()`]]

---
## 1. Con el objeto nativo `@Query`
Solicitar datos dinámicos se hace de la siguiente manera:

```ts
@Get()
async findAll(@Query('age') age: number, @Query('breed') breed: string) {
  return `This action returns all cats filtered by age: ${age} and breed: ${breed}`;
}

```

En donde el decorador `@Query()` extrae un objeto con todos los parámetros encontrados en la ruta, y son obtenidos por medio del acceso declarado en `queries.id`.  Sin embargo, lo usual es utilizar el decorador no para traer todos los parámetros, si no para obtener uno en particular, de la siguiente forma:

```ts
@Get()
findOne(@Query('id') id: string): string {
  return `This action returns a #${id} cat`;
}
```

> Importar`Query` desde el`@nestjs/common` paquete.

#### Desde un *DTO*
Haciendo uso del mismo `@Query()` es posible mapear el contenido paramétrico de la consulta en un *DTO* validable mediante `class-validator`, tal y como en el siguiente ejemplo:

```ts
// filter-users-dto.ts
import { IsOptional, IsInt, Min, IsString, IsIn } from 'class-validator';
import { Type } from 'class-transformer';

export class FilterUsersDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1; // Valor por defecto si no viene en la URL

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number = 10;

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsIn(['asc', 'desc'])
  order?: 'asc' | 'desc' = 'asc';
}
```

Y se usa de la siguiente manera en el [[Controlador]]:
```ts
// user-controller.ts
@Controller('users')
export class UsersController {
  @Get()
  findAll(@Query() filters: FilterUsersDto) {
    // filters.page ya es number (1 por defecto)
    // filters.limit ya es number (10 por defecto)
    // filters.search es string | undefined
    return this.usersService.findAll(filters);
  }
}
```

> **Ventaja:** Evitas llenar la firma del método con `@Query('orgId', ParseUUIDPipe) orgId: string, @Query('userId', ParseIntPipe) userId: number` y centralizas las reglas de validación.

---
## 2. Desde el objeto `@Request()`

```ts
import { Controller, Get, Req } from '@nestjs/common';
import { Request } from 'express';

@Controller('users')
export class UsersController {
  @Get()
  findAll(@Req() req: Request) {
    // Si la URL es /users?page=1&search=ana
    // req.query será: { page: '1', search: 'ana' }
    const { page, search } = req.query;

    return { page, search };
  }
}
```

> En `req.query`, todos los valores son estrictamente de tipo `string` (o `string[]`), ya que Express no ejecuta los pipes de transformación de NestJS sobre el objeto `Request` crudo. Por eso, en controladores siempre es preferible usar `@Query() params: UserParamsDto`.

---

## Filtros avanzados
Si su aplicación necesita manejar parámetros de consulta más complejos, como objetos anidados o matrices:

```plaintext

?filter[where][name]=John&filter[where][age]=30
?item[]=1&item[]=2
```

configure su adaptador HTTP (Express, Fastify o Node) para utilizar un analizador de consultas adecuado. En Express, utilice el`extended` analizador, que admite objetos de consulta enriquecidos:


```ts
// principal.ts
const app = await NestFactory.create<NestExpressApplication>(AppModule);
app.set('query parser', 'extended');
```

En Fastify, utilice la opción de`querystringParser` enrutador:

```ts
// principal.ts
const app = await NestFactory.create<NestFastifyApplication>(
  AppModule,
  new FastifyAdapter({
    routerOptions: {
      querystringParser: (str) => qs.parse(str),
    },
  }),
);
```

El adaptador Node toma la`querystringParser` opción directamente:

```ts
// principal.ts
const app = await NestFactory.create<NestNodeApplication>(
  AppModule,
  new NodeAdapter({
    querystringParser: (str) => qs.parse(str),
  }),
);
```