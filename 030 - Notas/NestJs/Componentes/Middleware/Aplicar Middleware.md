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
- [[#Excluyendo rutas|Excluyendo rutas]]
- [[#Múltiples middleware|Múltiples middleware]]
- [[#Middleware global|Middleware global]]

El middleware no está registrado en el`@Module()` decorador. En su lugar, lo configuras en el`configure()` método de la clase del módulo. Los módulos que incluyen middleware deben implementar la`NestModule` interfaz. Vamos a configurarlo en`LoggerMiddleware` el`AppModule` nivel.

```typescript
// aplicación.módulo.ts
import { Module, NestModule, MiddlewareConsumer } from '@nestjs/common';
import { LoggerMiddleware } from './common/middleware/logger.middleware.js';
import { CatsModule } from './cats/cats.module.js';

@Module({
  imports: [CatsModule],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(LoggerMiddleware)
      .forRoutes('cats');
  }
}
```

En el ejemplo anterior, se`LoggerMiddleware` aplica a los`/cats` controladores de ruta definidos en`CatsController` . Para restringir el middleware a un método de solicitud particular, pase un objeto que contenga la ruta`path` y la solicitud`method` al`forRoutes()` método. El siguiente ejemplo importa la`RequestMethod` enumeración para hacer referencia al método de solicitud deseado.

```typescript
// aplicación.módulo.ts
import { Module, NestModule, RequestMethod, MiddlewareConsumer } from '@nestjs/common';
import { LoggerMiddleware } from './common/middleware/logger.middleware.js';
import { CatsModule } from './cats/cats.module.js';

@Module({
  imports: [CatsModule],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(LoggerMiddleware)
      .forRoutes({ path: 'cats', method: RequestMethod.GET });
  }
}
```

---
## Excluyendo rutas
Para **excluir** ciertas rutas de la aplicación de middleware, utilice el`exclude()` método. Acepta una sola cadena, varias cadenas o un objeto`RouteInfo` que identifica las rutas a excluir:

```typescript

consumer
  .apply(LoggerMiddleware)
  .exclude(
    { path: 'cats', method: RequestMethod.GET },
    { path: 'cats', method: RequestMethod.POST },
    'cats/{*splat}',
  )
  .forRoutes(CatsController);
```

Con el ejemplo anterior, está`LoggerMiddleware` vinculado a todas las rutas definidas en el interior`CatsController` **excepto** aquellas que coinciden con las tres entradas pasadas al`exclude()` método.

> El método`exclude()` admite parámetros comodín utilizando el paquete path-to-regexp.[](https://github.com/pillarjs/path-to-regexp#parameters)

Las rutas pasadas se `exclude()` declaran sin el [prefijo global](https://docs.nestjs.com/faq/global-prefix), que Nest agrega a menos que la ruta quede excluida de él. Si una exclusión coincide con una ruta que está excluida del prefijo global y no tiene parámetros ni comodines, el middleware también se omite para esa ruta, que se sirve sin el prefijo. Esta coincidencia sigue la sensibilidad de la caja del enrutador.

```typescript

// main.ts
app.setGlobalPrefix('api', { exclude: ['health', 'health/ready'] });

// app.module.ts
consumer
  .apply(LoggerMiddleware)
  .exclude('health', 'health/*splat')
  .forRoutes('*splat');
```

Aquí`health/*splat` también se omite el middleware`/health/ready`. No coincide consigo mismo`/health`, por lo que`health` también aparece en la lista.

---
## Múltiples middleware
Para vincular varios middleware que se ejecutan secuencialmente, pase una lista separada por comas al`apply()` método:

```typescript
consumer.apply(cors(), helmet(), logger).forRoutes(CatsController);
```

---
## Middleware global

Para vincular el middleware a cada ruta registrada a la vez, utilice el`use()` método de la`INestApplication` instancia:

```typescript
// principal.ts
const app = await NestFactory.create(AppModule);
app.use(logger);
await app.listen(process.env.PORT ?? 3000);
```

> El middleware global registrado no`app.use()` puede acceder al contenedor DI, por lo que debe utilizar [middleware funcional](https://docs.nestjs.com/middleware#functional-middleware) allí. Alternativamente, utilice un middleware de clase y vincúlelo`.forRoutes('*')` dentro del`AppModule` (o cualquier otro módulo).