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
El JavaScript moderno depende en gran medida del manejo asincrónico de datos y Nest admite funciones por completo. Una función siempre devuelve un , por lo que un controlador de ruta puede devolver un valor diferido que Nest resuelve automáticamente:`async`, `async`, `Promise`

```ts
// gatos.controlador.ts
@Get()
async findAll(): Promise<any[]> {
  return [];
}
```

Los controladores de ruta también pueden devolver flujos observables *RxJS*. Nest se suscribe al flujo internamente y resuelve el último valor emitido una vez que se completa el flujo.[](https://rxjs.dev/guide/observable)

> Implementación nativa en contextos de comunicación por *streaming* (*WebSockets*, *SSE*, *gRCP*, *HttpStreamingConnections*)

```ts
// gatos.controlador.ts
@Get()
findAll(): Observable<any[]> {
  return of([]);
}
```

Ambos enfoques son válidos; elige el que mejor se adapte a tus necesidades.