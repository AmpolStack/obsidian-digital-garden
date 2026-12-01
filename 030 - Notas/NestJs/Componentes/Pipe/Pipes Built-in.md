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
## Pipes *Built-in*

Todos se importan de `@nestjs/common`. No necesitas escribirlos, vienen incluidos y distribuidos por el propio *framework*.

|Pipe|Para qué sirve|
|---|---|
|`ParseIntPipe`, `ParseFloatPipe`, `ParseBoolPipe`|Convertir a entero, decimal o booleano|
|`ParseUUIDPipe`, `ParseEnumPipe`, `ParseDatePipe`, `ParseArrayPipe`|Verificar y convertir UUID, enum, fecha o array|
|`ParseFilePipe`|Validar archivos subidos|
|`DefaultValuePipe`|Poner un valor por defecto si no llega nada|
|`ValidationPipe`|Validar objetos completos con **class-validator + class-transformer**|
|`StandardSchemaValidationPipe`|Validar objetos completos con **Zod, Valibot, ArkType**, etc.|

A los que empiezan con `Parse` se les llama en conjunto los pipes `Parse*`.

---

## Uso de Pipes *Built-in*

Los pipes tienen el siguiente uso, ellos validan expresamente y convierten el objeto al destino, si la conversión retorna error, o es invalida, transfiere a un `BadRequestException` (por defecto):

```typescript
// cats.controller.ts
@Get(':id')
findOne(@Param('id', ParseIntPipe) id: number) {
  return this.catsService.findOne(id);
}
```

Si llaman a `GET /abc`, la respuesta es:

```json
// error-response.json
{
  "statusCode": 400,
  "message": "Validation failed (numeric string is expected)",
  "error": "Bad Request"
}
```

Funcionan igual con parámetros de ruta, query string y body.

### Valores por defecto

Los `Parse*` fallan si el valor no llega. Pon `DefaultValuePipe` **antes** para evitarlo:

```typescript
// cats.controller.ts
@Get()
findAll(
  @Query('page', new DefaultValuePipe(0), ParseIntPipe) page: number,
) {
  return this.catsService.findAll(page);
}
```

Si no mandan `page`, se usa `0` y luego se convierte a número. Los pipes se ejecutan en el orden en que los escribes.

> En este caso en particular, el `DefaultValuePipe` requiere de tener una instancia por uso, puesto que el parámetro que recibe debe instanciarse al momento de crearlo