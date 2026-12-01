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
## Validar objetos completos: dos caminos

Para validar un body entero (`{ name, age }`) hay dos enfoques. Son **alternativas**: normalmente eliges uno.

|                        | Camino A: decoradores                   | Camino B: schemas                       |
| ---------------------- | --------------------------------------- | --------------------------------------- |
| Librerías              | ``class-validator`` + ``class-transformer`` | ```Zod``` (o ``Valibot``,`` ArkType``...) |
| Dónde defines la regla | En la clase DTO                         | En un objeto schema                     |
| Pipe oficial           | `ValidationPipe`                        | `StandardSchemaValidationPipe`          |
> Los **Pipe oficiales** están incluidos por defecto en la *pipeline* de *Nest* (con un mecanismo como: [[Incluir un Pipe#Global, desde `main.ts`]]), por lo que no es necesario agregarlo manualmente, podrá notar que estas características funcionan sin necesidad de agregar nada nuevo 

---
### Qué hace cada librería

- **```class-validator```**: valida usando decoradores (`@IsString()`, `@IsInt()`) sobre una clase. Solo valida _instancias_ de clases decoradas.
- **```class-transformer```**: convierte el objeto plano que llega por HTTP en una instancia de la clase DTO, para que ````class-validator```` pueda leer los decoradores. **No compite con `class-validator`: lo complementa**, por eso siempre se instalan juntos.
- **`Zod`**: defines un schema (`z.object({ ... })`) y lo usas para validar. También puedes obtener el tipo de TypeScript a partir del schema, así defines todo una sola vez.

---
### Cuál elegir

- `class-validator` + `class-transformer` es históricamente lo más común en NestJS y encaja con su estilo de clases y decoradores.
- `Zod` y los schemas han ganado mucho terreno, sobre todo en proyectos nuevos o cuando se quieren compartir reglas con el frontend.
- No hay respuesta única: si entras a un proyecto existente, usa lo que ya tenga; si empiezas desde cero, cualquiera sirve. Esto es una impresión general, no un dato medido de uso.

---
## Camino A: `class-validator`

Instalación:

```bash
# instalacion.sh
npm i `class-validator` `class-transformer`
```

El DTO con decoradores:

```typescript
// create-cat.dto.ts
import { IsString, IsInt } from '`class-validator`';

export class CreateCatDto {
  @IsString()
  name: string;

  @IsInt()
  age: number;
}
```

El controlador no necesita nada extra si el pipe es global:

```typescript
// cats.controller.ts
@Post()
create(@Body() dto: CreateCatDto) {
  return this.catsService.create(dto);
}
```

Internamente, el `ValidationPipe` hace dos pasos:

1. Convierte el objeto plano en instancia de `CreateCatDto` (`class-transformer`).
2. Revisa los decoradores (`class-validator`). Si algo falla, responde 400.

> Esto funciona porque el pipe puede leer el `metatype` del parámetro (la clase `CreateCatDto`). Por eso el tipo del parámetro debe ser una **clase**: si usas una `interface`, desaparece al compilar y el pipe no sabe qué validar. Esta técnica requiere TypeScript.

---
## Camino B: `Zod`

Instalación:

```bash
# instalacion.sh
npm i `Zod`
```

El schema y su tipo:

```typescript
// create-cat.schema.ts
import { z } from '`Zod`';

export const createCatSchema = z.object({
  name: z.string(),
  age: z.number(),
});

export type CreateCatDto = z.infer<typeof createCatSchema>;
```

A diferencia de `class-validator`, el pipe no puede adivinar qué schema aplicar, así que lo indicas en el parámetro:

```typescript
// cats.controller.ts
@Post()
create(@Body({ schema: createCatSchema }) dto: CreateCatDto) {
  return this.catsService.create(dto);
}
```

El `StandardSchemaValidationPipe` lee ese schema y valida. Los parámetros sin schema pasan sin cambios.

Notas:

- `Zod` requiere `strictNullChecks` activado en tu `tsconfig.json`.
- La documentación de pipes solo menciona esta sintaxis de pasada y remite a su sección de validación para los detalles completos.
- Para hacerlo automático, el pipe se registra como global (ver [[#Formas de incluir un pipe]]).

---

## Validación automática y opciones del `ValidationPipe`

El flujo automático consiste en registrar el pipe global **una vez**, y que cada DTO (o schema) se valide solo.

```typescript
// main.ts
app.useGlobalPipes(
  new ValidationPipe({
    transform: true, // tu método recibe la instancia del DTO ya transformada
    whitelist: true, // elimina propiedades que no estén decoradas en el DTO
  }),
);
```

Sin `transform: true`, tu método recibe el objeto plano original aunque la validación haya pasado.