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
Un guard es un **filtro de entrada con una sola pregunta: ¿esta petición puede llegar al handler, sí o no?** Se diferencia de un middleware en que **sabe qué handler va a ejecutarse**.

---
## Qué hace

Es una clase `@Injectable()` que implementa `CanActivate`, con un único método:

```typescript
// auth.guard.ts
@Injectable()
export class AuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest();
    return validateRequest(request);
  }
}
```

- Devuelve `true`: la petición sigue.
- Devuelve `false`: Nest lanza una `ForbiddenException` y responde 403. El handler no se ejecuta.
- Si quieres otro error, lanzas el tuyo: `throw new UnauthorizedException()`.

> Su uso típico es la **autorización**: roles, permisos, "¿este usuario puede entrar a esta ruta?".

---
## Cómo se compara con lo que ya conoces

| |Middleware|Guard|Pipe|
|---|---|---|---|
|Se ejecuta|Primero|Después de los middleware, antes de interceptores y pipes|Justo antes del método|
|Conoce el handler que se ejecutará|No|Sí (`ExecutionContext`)|Solo ve el argumento|
|Qué decide|Lo que quieras (autenticación, logs...)|Si la petición pasa o no|Si el dato es válido, y lo transforma|

Dos matices sobre tu analogía:

- **"One-way"**: sí, solo actúa a la entrada. Ver o modificar la respuesta le corresponde a los interceptores, no a los guards.
- **No es solo de lectura**: el guard puede dejar datos en la petición. De hecho, es habitual que un guard de autenticación asigne `request.user`.

---
## Por qué sabe qué handler va a ejecutarse

Recibe un `ExecutionContext`, que le permite saber exactamente qué método y qué controlador se van a ejecutar. Eso permite guards genéricos y reutilizables, configurados **por ruta** mediante metadata.

El ejemplo clásico es un guard de roles. Primero un decorador `@Roles()`:

```typescript
// roles.decorator.ts
import { Reflector } from '@nestjs/core';

export const Roles = Reflector.createDecorator<string[]>();
```

Se pone en las rutas que lo necesitan:

```typescript
// cats.controller.ts
@Post()
@Roles(['admin'])
create(@Body() dto: CreateCatDto) {}
```

Y el guard lee esa metadata con `Reflector`:

```typescript
// roles.guard.ts
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const roles = this.reflector.get(Roles, context.getHandler());
    if (!roles) return true; // ruta sin @Roles: pasa

    const user = context.switchToHttp().getRequest().user;
    return matchRoles(roles, user.roles); // matchRoles lo escribes tú
  }
}
```

Un mismo guard, aplicado a todo el controlador, permite rutas abiertas, rutas solo para `admin`, etc. 

>Nest no trae `matchRoles()`: su lógica la defines tú.

---
## Cómo incluirlo

Es el mismo patrón que los pipes, con `@UseGuards()` (de `@nestjs/common`):

```typescript
// cats.controller.ts
@Controller('cats')
@UseGuards(RolesGuard) // controlador
export class CatsController {
  @Post()
  @UseGuards(RolesGuard) // método
  create() {}
}
```

```typescript
// main.ts
app.useGlobalGuards(new RolesGuard()); // global, sin DI
```

```typescript
// app.module.ts
@Module({
  providers: [{ provide: APP_GUARD, useClass: RolesGuard }], // global, con DI
})
export class AppModule {}
```

|Nivel|Alcance|¿Permite DI?|
|---|---|---|
|Método|Una ruta|Sí, pasando la clase|
|Controlador|Todas sus rutas|Sí, pasando la clase|
|Global en `main.ts`|Toda la app|No|
|Global con `APP_GUARD`|Toda la app|Sí|

Notas:

- `@UseGuards()` acepta varios guards separados por coma: `@UseGuards(AuthGuard, RolesGuard)`.
- A diferencia de los pipes, no existe nivel de parámetro, porque el guard decide sobre la petición completa.
- Se puede declarar `APP_GUARD` varias veces; todos los guards se ejecutan en orden de registro.
- Como con los pipes, pasar la **clase** permite inyección de dependencias, y pasar una instancia (`new RolesGuard()`) no. El `RolesGuard` de arriba necesita DI porque inyecta `Reflector`, así que debe pasarse como clase o registrarse con `APP_GUARD`.
- Un `APP_GUARD` es global sin importar el módulo donde lo declares. No hay un guard limitado a "este módulo", igual que con los pipes.

---
## Qué guards trae Nest

La página no lista guards ya hechos. Lo normal es escribir el tuyo (el ejemplo es un `AuthGuard` y un `RolesGuard`). Para una implementación real de autenticación y autorización, la documentación remite a sus capítulos _authentication_ y _authorization_.

---
## Cuándo usarlo
- Úsalo para **decidir si la petición entra**: autenticación, roles, permisos.
- No lo uses para validar o transformar datos del body: eso es de los pipes. Y como los guards corren antes que los pipes, un guard nunca ve el dato ya validado.
- Cualquier excepción que lance un guard la maneja la capa de excepciones normal, igual que con los pipes.