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
Para acceder al *Body* se utiliza el decorador `@Body()`, este mismo es perfectamente compatible con el tipado de [[Typescript]].

> Sin embargo hay que tener una consideración, y es que al momento de crear *DTOs* es requerido que se desarrolle dentro de una **clase**, y no en una **interfaz** (como suele ser habitual en el lenguaje), porque las clases hacen parte del estándar `Javascript ES6`, por lo que se conservan como entidades reales en el JavaScript compilado. Las interfaces TypeScript, por el contrario, se eliminan durante la transpilación, por lo que Nest no puede hacer referencia a ellas en tiempo de ejecución. Esto es importante porque características como **las tuberías** dependen del acceso al metatipo de variables en tiempo de ejecución, lo que solo es posible con clases.

Un ejemplo de ello es el siguiente: 

```ts
// crear-cat.dto.ts
export class CreateCatDto {
  name: string;
  age: number;
  breed: string;
}
```

Tiene tres propiedades básicas. Ahora podemos usar el nuevo *DTO* dentro de`CatsController`:

```ts
// gatos.controlador.ts
@Post()
async create(@Body() createCatDto: CreateCatDto) {
  return 'This action adds a new cat';
}
```

---

También es posible acceder mediante el objeto `@Request()` en la propiedad `req.body()` de tipo `any`, lo que permite un tipado automático.

```ts
async example(@Req() request : Request){
	const dto : MyDTOClass = request.body();
	return { ... }
}

```