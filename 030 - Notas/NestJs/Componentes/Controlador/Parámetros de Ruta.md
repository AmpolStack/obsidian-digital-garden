---
banner: https://miro.medium.com/v2/resize:fit:4800/format:webp/0*mxX7vfPgKke5d3fV.png
status: seed
tags:
  - type/concept
author: Heyther
created: "2026-11-27"
updated: "2026-11-27"
banner_position: 34
---
En la necesidad de capturar parámetros de la ruta, *NestJs* provee los siguiente mecanismos:
- [[#1. Con el objeto nativo `@Param`|1. Con el objeto nativo `@Param`]]
		- [[#Desde un *DTO*|Desde un *DTO*]]
- [[#2. Desde el objeto `@Request()`|2. Desde el objeto `@Request()`]]

---
## 1. Con el objeto nativo `@Param`
Para aceptar datos dinámicos en la ruta se utiliza una sintaxis usual, enfocada en el `:` para especificar la ubicación del parámetro, de la siguiente forma:

```ts
@Get(':id')
findOne(@Param() params: any): string {
  console.log(params.id);
  return `This action returns a #${params.id} cat`;
}
```

En donde el decorador `@Param()` extrae un objeto con todos los parámetros encontrados en la ruta, y son obtenidos por medio del acceso declarado en `params.id`.  Sin embargo, lo usual es utilizar el decorador no para traer todos los parámetros, si no para obtener uno en particular, de la siguiente forma:

```ts
@Get(':id')
findOne(@Param('id') id: string): string {
  return `This action returns a #${id} cat`;
}
```

> Importar`Param` desde el`@nestjs/common` paquete.

#### Desde un *DTO*
Haciendo uso del mismo `@Param()` es posible mapear el contenido paramétrico de la *URL* en un *DTO* validable mediante `class-validator`, tal y como en el siguiente ejemplo:

```ts
// user-params-dto.ts
import { IsUUID, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class UserParamsDto {
  @IsUUID()
  orgId: string;

  // ⚠️ Importante: en la URL todo llega como string.
  // @Type(() => Number) convierte '42' a 42 antes de validar.
  @Type(() => Number)
  @IsInt()
  @Min(1)
  userId: number;
}
```

Y se usa de la siguiente manera en el [[Controlador]]:
```ts
// user-controller.ts
@Controller('orgs/:orgId/users')
export class UsersController {
  @Get(':userId')
  obtenerUsuario(@Param() params: UserParamsDto) {
    // params.orgId es string (UUID válido)
    // params.userId ya es number
    return { org: params.orgId, user: params.userId };
  }
}
```

> **Ventaja:** Evitas llenar la firma del método con `@Param('orgId', ParseUUIDPipe) orgId: string, @Param('userId', ParseIntPipe) userId: number` y centralizas las reglas de validación.

---
## 2. Desde el objeto `@Request()`

```ts
import { Controller, Get, Req } from '@nestjs/common';
import { Request } from 'express';

@Controller('orgs/:orgId/users')
export class UsersController {
  @Get(':userId')
  obtenerUsuario(@Req() req: Request) {
    const { orgId, userId } = req.params;
    return { orgId, userId };
  }
}
```

> En `req.params`, todos los valores son estrictamente de tipo `string` (o `string[]`), ya que Express no ejecuta los pipes de transformación de NestJS sobre el objeto `Request` crudo. Por eso, en controladores siempre es preferible usar `@Param() params: UserParamsDto`.