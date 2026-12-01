---
banner: https://miro.medium.com/v2/resize:fit:4800/format:webp/0*mxX7vfPgKke5d3fV.png
status: seed
tags:
  - type/concept
author: Heyther
created: 2026-11-27
updated: 2026-11-27
banner_position: 34
---
Para crear un componente o servicio el único requisito obligatorio es incluir el decorador `@Injectable()`, lo que otorga el acceso a la inyección de dependencias.

```ts
// user-service.ts
@Injectable()
export class UserService(){
...
}
```

Estos deben registrarse directamente en un [[Módulo]], al igual que un [[Controlador]], puesto que por defecto no se inserta en el contenedor de dependencias, en la lista de `providers`:
```ts
// app-module.ts
@Module({
  controllers: [UserController],
  providers: [UserService],
})
export class AppModule {}

```

Y se puede usar de 2 maneras:

- Desde constructor:
```ts
// user-controllers.ts
@Controller('/user')
export class UserController{
	constructor(private userService : UserService)
	
	...
}
```

- Desde propiedad:
```ts
// user-controllers.ts
@Controller('/user')
export class UserController{
	@Inject()
	private userService : UserService;
...
}
```

> Se prefiere inyectar desde constructor, sin embargo es totalmente valido hacerlo como propiedad
