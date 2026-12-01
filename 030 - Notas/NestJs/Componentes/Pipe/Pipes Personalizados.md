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
Un pipe propio implementa `PipeTransform` y tiene un único método, `transform()`:

```typescript
// parse-int.pipe.ts
import { PipeTransform, Injectable, BadRequestException } from '@nestjs/common';

@Injectable()
export class ParseIntPipe implements PipeTransform<string, number> {
  transform(value: string): number {
    const val = parseInt(value, 10);
    if (isNaN(val)) {
      throw new BadRequestException('Validation failed');
    }
    return val;
  }
}
```

Se usa igual que uno oficial: `@Param('id', ParseIntPipe) id: number`.

### Los dos parámetros de `transform()`

```typescript
// firma-transform.ts
transform(value: any, metadata: ArgumentMetadata)
```

- `value`: el argumento que llegó, antes de que lo reciba tu método.
- `metadata`: información sobre ese argumento.

| Propiedad de `metadata` | Qué indica                                                                                                |
| ----------------------- | --------------------------------------------------------------------------------------------------------- |
| `type`                  | Si viene de `body`, `query`, `param` o un decorador personalizado (`custom`)                              |
| `metatype`              | El tipo declarado en la firma (por ejemplo `String` o `CreateCatDto`). Es `undefined` si no declaras tipo |
| `data`                  | El string que pasaste al decorador, como `'id'` en `@Param('id')`                                         |
| `schema`                | El schema (Standard Schema) adjuntado con `@Body({ schema })`, o `undefined`                              |

Si declaras el tipo del parámetro como una `interface`, `metatype` vale `Object`.

---

## Pipes con dependencias

Si escribes `new MiPipe()` en el decorador, tú construyes el objeto y **Nest no puede inyectarle nada**. Para que el pipe use servicios, pasa la **clase** (sin `new`) y deja que Nest la instancie.

El pipe es una clase normal con `@Injectable()` y el servicio en el constructor:

```typescript
// cat-exists.pipe.ts
@Injectable()
export class CatExistsPipe implements PipeTransform<string, Promise<string>> {
  constructor(private readonly catsService: CatsService) {}

  async transform(id: string) {
    const exists = await this.catsService.exists(id);
    if (!exists) throw new NotFoundException('Gato no encontrado');
    return id;
  }
}
```

Se usa pasando la clase:

```typescript
// cats.controller.ts
@Get(':id')
findOne(@Param('id', CatExistsPipe) id: string) {
  return this.catsService.findOne(id);
}
```

Puntos a cuidar:

- El servicio debe ser alcanzable desde el módulo del controlador: está en sus `providers`, o el módulo importa otro que lo exporte. Si no, Nest lanza el error "can't resolve dependencies".

- Para un pipe **global** con dependencias, regístralo con `APP_PIPE` en un módulo (ver [[#Formas de incluir un pipe]]), no con `useGlobalPipes(new ...)`.

- Pasar la clase da inyección de dependencias pero no permite pasarle opciones; pasar una instancia permite opciones pero pierde la inyección. Si necesitas ambas, lleva la configuración a algo inyectable, como `ConfigService`.

Un pipe con acceso a servicios de negocio conviene usarlo con cuidado (ver [[#Dónde usar pipes y dónde no]]).