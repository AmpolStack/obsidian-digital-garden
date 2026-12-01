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
#### Global
Para crear un filtro de alcance global, haga lo siguiente:

```typescript
// principal.ts
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalFilters(new HttpExceptionFilter());
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
```

El `useGlobalFilters()` método no configura filtros para puertas de enlace o aplicaciones híbridas.

> Entender que el `useGlobalFilters()` no proporciona acceso a la inyección de dependencias, por ende, si necesita utilizar una dependencia dentro del contexto, deberá aplicarlo [[Desde Módulo]].