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
El filtro de excepciones incorporado maneja muchos casos automáticamente, pero es posible que desee **un control total** sobre la capa de excepciones, por ejemplo, para agregar registros o usar un esquema JSON diferente basado en factores dinámicos. Los filtros de excepción están diseñados exactamente para este propósito. Le permiten controlar el flujo exacto de ejecución y el contenido de la respuesta enviada al cliente.

```typescript
// http-exception.filter.ts
import { ExceptionFilter, Catch, ArgumentsHost, HttpException } from '@nestjs/common';
import type { Request, Response } from 'express';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const status = exception.getStatus();

    response
      .status(status)
      .json({
        statusCode: status,
        timestamp: new Date().toISOString(),
        path: request.url,
      });
  }
}
```

> **Sugerencia:** Todos los filtros de excepción deben implementar la interfaz genérica`ExceptionFilter<T>`. Esto requiere que usted proporcione el`catch(exception: T, host: ArgumentsHost)` método con su firma indicada. indica el tipo de excepción.`T`

> **Advertencia:** Si está utilizando`@nestjs/platform-fastify` , utilice`response.send()` en lugar de`response.json()` , e importe los tipos correspondientes desde`fastify` .

---
## Aplicar filtros
Aplicar un filtro debe se puede hacer desde multiples instancias o contextos, se listarán a continuación las formas:
1. [[Desde Función]]
2. [[Desde Clase]]
3. [[Global]]
4. [[Desde Módulo]]

---
## Atrapa todo (`@Catch()`)

Para capturar cada excepción no controlada, independientemente de su tipo o jerarquía (no es obligatorio que herede de `HttpException`), deje vacía la lista de parámetros del decorador: `@Catch()`.

  

> **Advertencia sobre el alcance del ciclo de vida:**
> 
> "Cada excepción no controlada" significa cada error que ocurre dentro de la tubería de una petición HTTP (middlewares, guards, interceptores, pipes y el controlador). Un filtro de NestJS **no reemplaza** a `process.on('uncaughtException')` ni a `process.on('unhandledRejection')`. Cualquier error lanzado dentro de un `setTimeout`, un listener de eventos fuera de la petición o una promesa sin `await` escapa del contexto HTTP y debe manejarse a nivel de proceso en Node.js.
> 
>   

### Notas de implementación y tipado

- **Tipado con `unknown`:** Aunque el CLI (`nest g f`) genera la plantilla con un genérico `<T>`, en un filtro `@Catch()` global debe eliminar el genérico y tipar `exception` como `unknown`. Esto obliga a validar el tipo con `instanceof` antes de acceder a sus propiedades.
    
- **Independencia de plataforma (`HttpAdapterHost` vs. `host.switchToHttp()`):**
    
    - Si su aplicación corre sobre un motor fijo (por ejemplo, Express) y no requiere portabilidad, puede usar directamente `host.switchToHttp().getResponse<Response>()` para responder con `res.status(...).json(...)` sin inyectar dependencias adicionales.
        
    - El siguiente ejemplo utiliza `HttpAdapterHost` porque actúa como una fachada agnóstica al motor HTTP, permitiendo que exactamente el mismo filtro funcione tanto en **Express** como en **Fastify** sin cambiar una sola línea:
        

```ts
import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';

@Catch()
export class CatchEverythingFilter implements ExceptionFilter {
  constructor(private readonly httpAdapterHost: HttpAdapterHost) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    // Se resuelve aquí porque en ciertos contextos tempranos puede no estar listo en el constructor
    const { httpAdapter } = this.httpAdapterHost;
    const ctx = host.switchToHttp();

    const httpStatus =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const responseBody = {
      statusCode: httpStatus,
      timestamp: new Date().toISOString(),
      path: httpAdapter.getRequestUrl(ctx.getRequest()),
    };

    httpAdapter.reply(ctx.getResponse(), responseBody, httpStatus);
  }
}
```

> **Orden de registro y convivencia de filtros:**
> 
> - Si crea filtros vinculados a clases de error específicas (por ejemplo, `@Catch(MiErrorDeDominio)`), estos **no eliminan** el filtro global por defecto de NestJS; ambos conviven y cada uno atiende sus propios errores.
>     
> - Si combina un filtro general (`@Catch()`) con uno específico (`@Catch(HttpException)`), registre **primero el filtro general** (`@Catch()`) y después el específico, para que NestJS evalúe primero la regla más concreta.
>     

---
## Herencia (`BaseExceptionFilter`)

Cuando sus errores tienen clases propias bien definidas, lo ideal es implementar la interfaz `ExceptionFilter` desde cero con `@Catch(ClaseDeError)`, permitiendo que los errores HTTP estándar sigan siendo manejados por NestJS sin interferencias.

Sin embargo, registrar un filtro global `@Catch()` reemplaza por completo el manejador por defecto del framework. Extender de `BaseExceptionFilter` es útil en **dos escenarios puntuales**:
  
1. **Filtrado por condiciones internas (sin clase propia):** Cuando debe usar `@Catch()` global para inspeccionar propiedades internas del error (como códigos de error de base de datos `exception.code === '23505'`) y delegar el resto de excepciones al comportamiento estándar de NestJS.
    
2. **Enriquecimiento transversal:** Cuando desea mantener intacto el formato de respuesta por defecto de NestJS, pero necesita ejecutar una acción previa (como enviar trazas a Sentry o registrar métricas en errores 500) antes de que el framework responda.
    

Para delegar el procesamiento al filtro base, extienda `BaseExceptionFilter` y llame a `super.catch(exception, host)`:

```ts
// all-exceptions.filter.ts
import { Catch, ArgumentsHost, HttpException } from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';

@Catch()
export class AllExceptionsFilter extends BaseExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    // 1. Lógica personalizada o condición específica
    if (!(exception instanceof HttpException)) {
      console.error('Error inesperado capturado antes de delegar:', exception);
    }

    // 2. Delega el formateo y envío de la respuesta HTTP estándar a NestJS
    super.catch(exception, host);
  }
}
```

> **Advertencia de instanciación:**
> 
> Los filtros con alcance de método o controlador que extiendan `BaseExceptionFilter` **no deben** instanciarse manualmente con `new` (use `@UseFilters(AllExceptionsFilter)` para que NestJS inyecte sus dependencias).

### Formas de registrar un filtro global que extiende `BaseExceptionFilter`

1. **Mediante `useGlobalFilters` en `main.ts`:** Debe extraer manualmente el `httpAdapter` y pasarlo al constructor:
    

```ts
async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const { httpAdapter } = app.get(HttpAdapterHost);
  app.useGlobalFilters(new AllExceptionsFilter(httpAdapter));

  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
```

2. **Mediante inyección de dependencias (`APP_FILTER`):** Al registrarlo como provider en `AppModule`, NestJS inyecta el `httpAdapter` de forma automática sin necesidad de instanciarlo manualmente.