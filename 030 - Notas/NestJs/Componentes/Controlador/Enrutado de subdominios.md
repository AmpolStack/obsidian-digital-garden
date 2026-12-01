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
El`@Controller()` decorador puede tomar la`host` opción de exigir que el host HTTP de las solicitudes entrantes coincida con un valor específico.

```ts
// admin.controlador.ts
@Controller({ host: 'admin.example.com' })
export class AdminController {
  @Get()
  index(): string {
    return 'Admin page';
  }
}
```

> Dado que **Fastify** no admite enrutadores anidados, utilice el adaptador Express predeterminado o el adaptador Node si confía en el enrutamiento de subdominios.

Al igual que una ruta`path`, la`host` opción puede usar tokens para capturar el valor dinámico en esa posición en el nombre del host, como lo muestra el token del parámetro del host en el`@Controller()` decorador a continuación. Puede acceder a los parámetros del host declarados de esta manera con el`@HostParam()` decorador, agregado a la firma del método.

```ts
// cuenta.controlador.ts
@Controller({ host: ':account.example.com' })
export class AccountController {
  @Get()
  getInfo(@HostParam('account') account: string) {
    return account;
  }
}
```