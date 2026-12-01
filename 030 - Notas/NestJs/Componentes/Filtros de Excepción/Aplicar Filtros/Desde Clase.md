---
status: seed
tags: [type/concept, stack/backend]
created: 2026-11-30
updated: 2026-11-30
banner: https://miro.medium.com/v2/resize:fit:4800/format:webp/0*mxX7vfPgKke5d3fV.png
author: Heyther
banner_position: 34
---
#### Desde Clase
En el ejemplo anterior, se`HttpExceptionFilter` aplica solo al`create()` controlador de ruta, lo que lo convierte en un método específico. Los filtros de excepción pueden tener un alcance de diferentes niveles: alcance del método (un método de un controlador, solucionador o puerta de enlace), alcance del controlador o alcance global. Por ejemplo, para configurar un filtro con alcance de controlador, haga lo siguiente:

```typescript
// gatos.controlador.ts
@Controller()
@UseFilters(new HttpExceptionFilter())
export class CatsController {}
```

Esto configura el`HttpExceptionFilter` controlador de ruta para cada ruta definida dentro del`CatsController`.