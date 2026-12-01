---
status: seed
tags: [type/concept, stack/backend]
created: 2026-11-29
updated: 2026-11-29
banner: https://miro.medium.com/v2/resize:fit:4800/format:webp/0*mxX7vfPgKke5d3fV.png
author: Heyther
banner_position: 34
---

[[NestJs]] ya provee una forma de trabajar por defecto, la cual simplifica y evita crear filtros personalizados haciendo uso de la clase `HttpException`. 
Esta clase ya es interceptada por [[Filtros de Excepción]] pre-añadidos desde y permite algunas personalizaciones en los mensajes de respuesta.

- [[#1. Uso de `HttpException`|1. Uso de `HttpException`]]
- [[#2. Parámetros de `HttpException`|2. Parámetros de `HttpException`]]
- [[#3. Excepciones que heredan de `HttpException`|3. Excepciones que heredan de `HttpException`]]

---
## 1. Uso de `HttpException`

Un ejemplo de su uso es el siguiente:
```typescript
// gatos.controlador.ts
@Get()
async findAll() {
  throw new HttpException('Forbidden', HttpStatus.FORBIDDEN);
}
```
Lanza una excepción del tipo `HttpException`, especifica el `message` y el `statusCode` del mismo.

De esa manera, sin depender de expulsar el contexto *Http* o interceptarlo por medio de un filtro propio, la respuesta ante la excepción es la siguiente:
```json
{
  "statusCode": 403,
  "message": "Forbidden"
}
```

---
## 2. Parámetros de `HttpException`

```typescript
new HttpException(response, status, options?)
```

| Parámetro  | Obligatorio | Qué hace                                                                                       |
| ---------- | ----------- | ---------------------------------------------------------------------------------------------- |
| `response` | Sí          | Define el cuerpo JSON de la respuesta. Puede ser un `string` o un `object`.                    |
| `status`   | Sí          | Código HTTP (se recomienda usar el enum `HttpStatus`, p. ej. `HttpStatus.FORBIDDEN`).          |
| `options`  | No          | Objeto con `cause`, y opcionalmente `errorCode` (y `description` en las excepciones built-in). |

**`response`: string vs. objeto**

- Si pasas un **string**, solo reemplaza el campo `message`. Nest completa el resto:

```ts
throw new HttpException('Forbidden', HttpStatus.FORBIDDEN);
// → { "statusCode": 403, "message": "Forbidden" }
```

- Si pasas un **objeto**, ese objeto es _todo_ el cuerpo, tal cual:

```ts
throw new HttpException({ status: 403, error: 'This is a custom message' }, HttpStatus.FORBIDDEN);
// → { "status": 403, "error": "This is a custom message" }
```

Aquí Nest ya no agrega `statusCode` ni `message`.

**`options`**

- `cause`: el error original que provocó esta excepción. **No se envía al cliente**, solo sirve para logging y depuración.
- `errorCode`: un identificador estable (p. ej. `'WEAK_PASSWORD'`) que **sí se incluye** en la respuesta, no es estándar, pero recomendable, la idea es que se defina desde el dominio, y funcionen como un código de estado interno, de forma que sus aplicaciones entiendan exactamente el tipo de error y la naturaleza del mismo.
- `description` (solo en las excepciones built-in como `BadRequestException`): aparece en el campo `error` de la respuesta.

```ts
throw new BadRequestException('Something bad happened', {
  cause: new Error(),
  description: 'Some error description',
});
// → { "message": "Something bad happened", "error": "Some error description", "statusCode": 400 }
```

Además, si pasas una instancia de `Error` como `response`, no se serializa: se envía el cuerpo por defecto. Para conservar ese error, pásalo como `cause`.

---
## 3. Excepciones que heredan de `HttpException`
En *Nest* cualquier clase que herede de la base `HttpException` es inmediatamente incluida en el mecanismo de filtros de fábrica, y hay 2 vías para poder ejecutar excepciones con mayor especificidad, estos son:
- [[Excepciones personalizadas]]
- [[Excepciones HTTP Integradas]]