---
banner: https://miro.medium.com/v2/resize:fit:4800/format:webp/0*mxX7vfPgKke5d3fV.png
status: seed
tags:
  - type/concept
  - stack/backend
author: Heyther
created: "2026-11-29"
updated: "2026-11-29"
banner_position: 34
---
En la mayoría de los casos, no necesitará escribir excepciones personalizadas y podrá utilizar las excepciones HTTP de Nest integradas que se describen en la siguiente sección. Si necesita excepciones personalizadas, es una buena práctica crear su propia **jerarquía** de excepciones, en la que sus excepciones personalizadas heredan de la clase base`HttpException`. Luego, Nest reconoce sus excepciones y se encarga automáticamente de las respuestas de error. Implementemos una excepción personalizada de este tipo:

```typescript
// prohibido.excepción.ts
export class ForbiddenException extends HttpException {
  constructor() {
    super('Forbidden', HttpStatus.FORBIDDEN);
  }
}
```

Dado que extiende`ForbiddenException` la base`HttpException`, funciona con el controlador de excepciones incorporado, por lo que podemos usarlo dentro del`findAll()` método.

```typescript
// gatos.controlador.ts 
@Get()
async findAll() {
  throw new ForbiddenException();
}
```