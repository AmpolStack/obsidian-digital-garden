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

## Formas de incluir un pipe

Un pipe puede enchufarse en cinco niveles. De más específico a más general:

---
### En un parámetro

```typescript
// cats.controller.ts
@Get(':id')
findOne(@Param('id', ParseIntPipe) id: number) {
  return this.catsService.findOne(id);
}
```

Útil cuando la regla afecta a un solo parámetro. Es el nivel donde puedes **encadenar varios pipes** sobre el mismo valor (ver [[#Transformar datos simples]]).

---
### En un método

```typescript
// cats.controller.ts
@Post()
@UsePipes(new ZodValidationPipe(createCatSchema))
create(@Body() dto: CreateCatDto) {
  return this.catsService.create(dto);
}
```

Se aplica a **todos los parámetros** de ese método. `@UsePipes()` se importa de `@nestjs/common`.

---
### En un controlador completo

```typescript
// cats.controller.ts
@Controller('cats')
@UsePipes(ValidationPipe)
export class CatsController {
  // ...
}
```

Se aplica a todos los métodos de ese controlador.

> Fuera de la documentación oficial Es el mismo `@UsePipes()` puesto sobre la clase.

---
### Global, desde `main.ts`

```typescript
// main.ts
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(new ValidationPipe());
  await app.listen(3000);
}
bootstrap();
```

Se aplica a **todas las rutas** de la aplicación. Limitación: como se registra fuera de cualquier módulo, **no puede inyectar dependencias**.

---
### Global, desde un módulo

```typescript
// app.module.ts
import { Module, ValidationPipe } from '@nestjs/common';
import { APP_PIPE } from '@nestjs/core';

@Module({
  providers: [{ provide: APP_PIPE, useClass: ValidationPipe }],
})
export class AppModule {}
```

También es global, sin importar en qué módulo lo registres, pero **sí permite inyección de dependencias**. Es el camino para un pipe global que use servicios.

---
### Resumen de niveles

|Nivel|Cómo|Alcance|¿Permite DI?|
|---|---|---|---|
|Parámetro|`@Body(MiPipe)`|Un parámetro|Sí, si pasas la clase|
|Método|`@UsePipes(MiPipe)`|Todos los parámetros del método|Sí, si pasas la clase|
|Controlador|`@UsePipes(MiPipe)` sobre la clase|Todo el controlador|Sí, si pasas la clase|
|Global (`main.ts`)|`app.useGlobalPipes(new MiPipe())`|Toda la app|No|
|Global (módulo)|`APP_PIPE`|Toda la app|Sí|

> Fuera de la documentación oficial Cuando hay pipes en varios niveles para el mismo parámetro, se ejecutan de lo general a lo específico: global, controlador, método y parámetro.

----
### Clase o instancia

- `@Param('id', ParseIntPipe)` (clase): Nest la instancia por ti y habilita la inyección de dependencias.
- `@Param('id', new ParseIntPipe({ errorHttpStatusCode: 406 }))` (instancia): puedes pasarle opciones, pero **pierdes la inyección de dependencias**, porque tú construyes el objeto.

> Desde la documentación oficial se recomienda incluirlo desde la clase, puesto que en memoria es mucho menos costoso en la mayoría de los casos (si es que es un *provider singleton*)