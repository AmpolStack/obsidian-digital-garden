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
[[NestJs]] proporciona un conjunto de excepciones estándar que heredan de la base`HttpException`. Están expuestos desde el`@nestjs/common` paquete y representan muchas de las excepciones HTTP más comunes:

- `BadRequestException`
- `UnauthorizedException`
- `NotFoundException`
- `ForbiddenException`
- `NotAcceptableException`
- `RequestTimeoutException`
- `ConflictException`
- `GoneException`
- `HttpVersionNotSupportedException`
- `PayloadTooLargeException`
- `UnsupportedMediaTypeException`
- `UnprocessableEntityException`
- `InternalServerErrorException`
- `NotImplementedException`
- `ImATeapotException`
- `MethodNotAllowedException`
- `MisdirectedException`
- `BadGatewayException`
- `ServiceUnavailableException`
- `GatewayTimeoutException`
- `PreconditionFailedException`

Todas las excepciones integradas también pueden proporcionar un error`cause` y una descripción del error a través del`options` parámetro:

```typescript

throw new BadRequestException('Something bad happened', {
  cause: new Error(),
  description: 'Some error description',
});
```

La respuesta entonces se ve así:

```json

{
  "message": "Something bad happened",
  "error": "Some error description",
  "statusCode": 400
}
```