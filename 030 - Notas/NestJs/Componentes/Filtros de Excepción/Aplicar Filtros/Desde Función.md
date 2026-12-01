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
#### Desde Función
Se debe aplicar por medio del decorador `@UseFilters()`, y **recibe una instancia** o un ***typo* de excepción**.

```typescript
// cats.controller.ts
@Post()
@UseFilters(new HttpExceptionFilter())
async create(@Body() createCatDto: CreateCatDto) {
  throw new ForbiddenException();
}
```

La diferencia entre los parámetros que recibe es la siguiente:
- **Instancia:** Si pasa una instancia usted mismo controla la referencia del filtro, y no está sujeta al inyector de dependencia.
- **Tipo:** Si pasa un tipo, entonces la entrega del mismo se deroga al inyector de dependencias.

> Prefiera filtros de enlace por clase en lugar de por instancia cuando sea posible. Esto reduce **el uso de memoria**, ya que Nest puede reutilizar instancias de la misma clase en todo su módulo.