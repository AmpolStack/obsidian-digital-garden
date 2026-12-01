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
En un [[Controlador]] de *Nest* se pueden realizar las siguiente operaciones:

- [[#1. Solicitar Headers (Petición)|1. Solicitar Headers (Petición)]]
- [[#2. Devolver *Headers*|2. Devolver *Headers*]]
		- [[#1. Con el objeto nativo `@Header`|1. Con el objeto nativo `@Header`]]
		- [[#2. Con el objeto `@Response`|2. Con el objeto `@Response`]]
- [[#3. Solicitar un Header Obligatorio|3. Solicitar un Header Obligatorio]]
		- [[#1. Usar un *DTO* con `class-validator`|1. Usar un *DTO* con `class-validator`]]
		- [[#2: Crear un decorador propio|2: Crear un decorador propio]]

---
## 1. Solicitar Headers (Petición)
`@Headers()` no valida por sí solo, así que la forma más simple de exigirlo es lanzando una excepción si viene vacío:

```ts
import { Controller, Get, Headers, BadRequestException } from '@nestjs/common';

@Controller('ejemplo')
export class EjemploController {
  
  @Get()
  obtenerDatos(@Headers('x-api-key') apiKey: string) {
    if (!apiKey) {
      throw new BadRequestException('Falta el header x-api-key');
    }
    return { mensaje: 'Acceso permitido', apiKey };
  }
  
}
```

> Con el adaptador de *Node/Express* siempre convierte los nombres de headers entrantes a **minúsculas**, por defecto el adaptador de *Fastify* no realiza lo mismo.
>
>Si se requiere acceder al *Header* con su nombre sin parseo a minúsculas la única forma de hacerlo es por medio de `res.rawHeaders()` lo que devolverá el *array* con los headers sin operaciones extra.

---
## 2. Devolver *Headers*
Para ello hay 3 formas comunes:
1. **Con el objeto nativo `@Header`**
2. **Con el objeto `@Response`**

#### 1. Con el objeto nativo `@Header`
En casos donde cualquier respuesta de éxito requiera SIEMPRE devolver uno o varios *Header*.

```ts
import { Controller, Get, Header } from '@nestjs/common';

@Controller('ejemplo')
export class EjemploController {

  @Get('fijo')
  @Header('X-Mi-Header', 'Valor-Fijo')
  responderFijo() {
    return { ok: true };
  }

}
```

#### 2. Con el objeto `@Response`
Este se usa en casos donde se requiere mayor control, como en casos donde se debe incluir un encabezado bajo ciertas condiciones.

- **Por defecto:** Con `{ passthrough : false }`
```ts
import { Controller, Get, Res } from '@nestjs/common';
import { Response } from 'express';

@Controller('ejemplo')
export class EjemploController {

  @Get('nativo')
  responderNativo(@Res() res: Response) {
    res.set('X-Mi-Header', 'Valor-123');
    
    // OBLIGATORIO enviar la respuesta manualmente:
    res.status(200).json({ ok: true }); 
  }

}
```

- Con `{ passthrough : true }`
```ts
import { Controller, Get, Res } from '@nestjs/common';
import { Response } from 'express';

@Controller('ejemplo')
export class EjemploController {

  @Get('hibrido')
  responderHibrido(@Res({ passthrough: true }) res: Response) {
    res.set('X-Mi-Header', 'Valor-123');
    
    // NestJS envía el JSON automáticamente:
    return { ok: true }; 
  }

}
```

---
## 3. Solicitar un Header Obligatorio
**No existe un decorador nativo `[HeaderRequired]` en NestJS.** A diferencia de [[ASP.NET]] (`[FromHeader]` + `[Required]`), NestJS no trae validación integrada en sus decoradores de ruta; delega toda la validación a librerías externas (`class-validator`) o a tus propios decoradores.

Tienes dos formas reales de evitar escribir `if (!header)` en cada controlador:
1. Usar un *DTO* con `class-validator`
2. Crear un decorador propio

#### 1. Usar un *DTO* con `class-validator`
Es la forma estándar de NestJS cuando quieres que la validación sea automática y declarativa. Solo creas una clase una vez y NestJS la valida solo:

```ts
// 1. Defines la clase con las reglas
import { Expose } from 'class-transformer';
import { IsNotEmpty } from 'class-validator';

export class MisHeaders {
  @Expose({ name: 'x-api-key' })
  @IsNotEmpty({ message: 'x-api-key es obligatorio' })
  apiKey: string;
}

// 2. En el controlador no escribes ni un solo "if"
@Get()
obtenerDatos(@Headers() headers: MisHeaders) {
  return { apiKey: headers.apiKey };
}
```

> Requiere tener `app.useGlobalPipes(new ValidationPipe({ transform: true }))` en tu `main.ts`

#### 2: Crear un decorador propio
Si se prefiere una sintaxis estilo `[HeaderRequired]` de C#, creas este archivo de 10 líneas una única vez en tu proyecto y ya lo puedes reutilizar en todos tus controladores:
```ts
// required-header.decorator.ts
import { createParamDecorator, ExecutionContext, BadRequestException } from '@nestjs/common';

export const RequiredHeader = createParamDecorator(
  (nombreHeader: string, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const valor = request.headers[nombreHeader.toLowerCase()];

    if (!valor) {
      throw new BadRequestException(`El header '${nombreHeader}' es requerido`);
    }
    return valor;
  },
);
```

Y se usa de la siguiente manera

```ts
@Get()
obtenerDatos(@RequiredHeader('x-api-key') apiKey: string) {
  return { apiKey };
}
```
