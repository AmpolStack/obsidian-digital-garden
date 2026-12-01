---
status: seed
tags: [type/concept]
created: 2026-11-27
updated: 2026-11-27
banner: https://miro.medium.com/v2/resize:fit:4800/format:webp/0*mxX7vfPgKke5d3fV.png
author: Heyther
banner_position: 34
---

Dentro del [[Controlador]] los códigos de estado por defecto devuelven un **200**, a excepción de las solicitudes *POST*, en las cuales devuelve un **201**, si se pretende configurar el código de estado se puede hacer de 2 formas: 
1. **Desde el objeto nativo `HttpCode()`**
2. **Desde el objeto de librería `Request`**

---
## 1. Desde el objeto nativo `HttpCode()`
Este define el código de estado que se devuelve en cualquier `return` del método, se utiliza en cualquier caso de éxito en el *endpoint* se requiera devolver el mismo estado.

```ts
import { Controller, Post, HttpCode, HttpStatus, Body } from '@nestjs/common';

@Controller('items')
export class ItemsController {

  @Post()
  @HttpCode(HttpStatus.ACCEPTED) // o simplemente @HttpCode(202)
  create(@Body() createItemDto: any) {
    return { 
      message: 'Solicitud aceptada para procesamiento',
      data: createItemDto 
    };
  }
  
}
```

---
## 2. Desde el objeto de librería `Request`
Útil en instancias en las cuales se requiera de un mayor control del estado, pues en muchas ocasiones puede haber más de un código de estado exitoso según ciertas condiciones: 

1. **Por defecto:** Con `{passthrough : false}`
```ts
import { Controller, Post, Res, HttpStatus } from '@nestjs/common';
import type { Response } from 'express';

@Controller('items')
export class ItemsController {
  @Post()
  create(@Res() response: Response) {
    return response
      .status(HttpStatus.CREATED)
      .json({ message: 'Elemento creado' });
  }
}
```

2. Con `{passthrough : true}`
```ts
import { Controller, Post, Res, HttpStatus, Body } from '@nestjs/common';
import type { Response } from 'express';

@Controller('items')
export class ItemsController {
  @Post()
  create(
    @Body() dto: any,
    @Res({ passthrough: true }) res: Response, // O @Response({ passthrough: true })
  ) {
    const yaExiste = false; // Tu lógica de negocio

    // Modificas el estado en el objeto nativo...
    res.status(yaExiste ? HttpStatus.OK : HttpStatus.CREATED);

    // ...pero sigues haciendo return normal para no romper Interceptors ni serialización
    return {
      status: yaExiste ? 'actualizado' : 'creado',
      data: dto,
    };
  }
}
```

---

## Estados de error
Si bien, en el planteamiento anterior [[#2. Desde el objeto de librería `Request`]]  permite especificar más de un código de estado, por lo que uno podría determinar la posibilidad de manualmente asignar un código de estado según el error que se catchea, de la forma:

```ts
try{
	const user = this.userService.create({...})
	response.status(HttpStatus.CREATED);
	return { user: user, date : new Date() }
}
catch{
	response.status(HttpStatus.BAD_REQUEST);
	return { 'No fué posible crear el usuario' }
}
```

Lo recomendado desde [[NestJs]] es realizar esta operación por medio de las excepciones en sus objetos nativos de error incluidos en `@nestjs/common`, de la siguiente manera: 

```ts
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';

@Injectable()
export class UsuariosService {
  buscarPorId(id: number) {
    if (id <= 0) {
      throw new BadRequestException('El ID debe ser mayor a 0'); // Devuelve 400
    }

    const usuario = null;
    if (!usuario) {
      throw new NotFoundException('Usuario no encontrado'); // Devuelve 404
    }

    return usuario;
  }
}
```

Entre estas excepciones están las siguientes:
- `BadRequestException` (`400`)
- `UnauthorizedException` (`401`)
- `ForbiddenException` (`403`)
- `NotFoundException` (`404`)
- `ConflictException` (`409`)
- `InternalServerErrorException` (`500`)

Y muestra las respuestas en un formato estándar como el siguiente:
```json
{
  "message": "Usuario no encontrado",
  "error": "Not Found",
  "statusCode": 404
}
```
Este comportamiento es configurable, revisar en [[NestJs/Configuración de Excepciones]]
