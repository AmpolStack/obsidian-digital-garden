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
# Interceptores en NestJS

## Qué es

Clase `@Injectable()` que implementa `NestInterceptor` y **envuelve la ejecución del handler** de una ruta. Permite:

- Ejecutar lógica antes y después del handler.
- Transformar el valor que retorna.
- Transformar la excepción que lanza.
- Impedir que se ejecute y devolver otro valor (caché).

Está inspirado en la programación orientada a aspectos (AOP): lógica transversal declarada fuera del controlador.

## Qué es el handler

Método del controlador que atiende una ruta, el que lleva `@Get()`, `@Post()`, etc. El controlador es la clase; el handler, uno de sus métodos.

```typescript
// cats.controller.ts
@Controller('cats')
export class CatsController {
  @Post()
  create(@Body() dto: CreateCatDto) {} // handler de POST /cats
}
```

Cuando guards, interceptores y pipes se ejecutan, Nest ya resolvió cuál es el handler. Por eso pueden consultarlo mediante el contexto:

- `context.getHandler()`: referencia al método que está por ejecutarse.
- `context.getClass()`: referencia al controlador.

## Cómo funciona

El único método, `intercept()`, recibe dos argumentos:

- `context` (`ExecutionContext`): el mismo objeto que usan los guards. Da acceso al handler, a su clase y a los argumentos de la petición.
- `next` (`CallHandler`): su método `handle()` invoca al handler y devuelve un `Observable` (RxJS) con su resultado.

```typescript
// logging.interceptor.ts
@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    console.log('Before...');
    const now = Date.now();

    return next.handle().pipe(
      tap(() => console.log(`After... ${Date.now() - now}ms`)),
    );
  }
}
```

Reglas:

- Lo que se escribe antes de `next.handle()` corre antes del handler.
- Los operadores aplicados al `Observable` corren cuando el handler emite su resultado.
- **Si no se llama a `handle()`, el handler no se ejecuta.**
- `intercept()` puede ser `async`.
- Puede inyectar dependencias por constructor.

## Operadores habituales

|Caso|Operador|Efecto|
|---|---|---|
|Logging, medir tiempos|`tap()`|Ejecuta algo al llegar el resultado, sin alterarlo|
|Transformar la respuesta|`map()`|Cambia el valor retornado|
|Transformar el error|`catchError()`|Reemplaza la excepción lanzada|
|Reemplazar el handler|`of()`|Devuelve un valor sin llamar a `handle()`|
|Cortar por tiempo|`timeout()` + `catchError()`|Falla si el handler tarda demasiado|

## Ejemplos

### Transformar la respuesta

```typescript
// transform.interceptor.ts
@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<T, { data: T }> {
  intercept(context: ExecutionContext, next: CallHandler): Observable<{ data: T }> {
    return next.handle().pipe(map(data => ({ data })));
  }
}
```

Un handler que retorna `[]` produce `{ "data": [] }`. Registrado como global, todas las rutas responden con ese formato sin tocar los controladores.

### Leer la metadata del handler

Un decorador adjunta información a la ruta, y el interceptor la lee con `Reflector`:

```typescript
// audit.decorator.ts
export const Audit = Reflector.createDecorator<string>();
```

```typescript
// cats.controller.ts
@Post()
@Audit('cat.created')
create(@Body() dto: CreateCatDto) {
  return this.catsService.create(dto); // retorna { id: 7, name: 'Tom' }
}
```

```typescript
// audit.interceptor.ts
@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(
    private reflector: Reflector,
    private auditService: AuditService,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler) {
    const action = this.reflector.get(Audit, context.getHandler());
    if (!action) return next.handle(); // ruta sin @Audit: no hace nada

    const user = context.switchToHttp().getRequest().user;
    return next.handle().pipe(
      mergeMap(async result => {
        await this.auditService.record({ action, userId: user.id, result });
        return result;
      }),
    );
  }
}
```

Combina tres datos que solo un interceptor reúne: la etiqueta de la ruta (`cat.created`), el usuario de la petición y el objeto que retornó el handler. `mergeMap` hace que la respuesta espere a la auditoría y que un fallo se propague por la capa de excepciones; con `tap` el trabajo asíncrono se dispararía sin esperarse.

### Reemplazar el handler (caché)

```typescript
// cache.interceptor.ts
@Injectable()
export class CacheInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const isCached = true;
    if (isCached) return of([]); // el handler no se ejecuta
    return next.handle();
  }
}
```

Es una versión mínima: una caché real necesita TTL e invalidación. Para hacerla configurable por ruta se combina con `Reflector` y un decorador propio, igual que un guard de roles.

### Timeout

```typescript
// timeout.interceptor.ts
return next.handle().pipe(
  timeout(5000),
  catchError(err => {
    if (err instanceof TimeoutError) {
      return throwError(() => new RequestTimeoutException());
    }
    return throwError(() => err);
  }),
);
```

## Formas de incluir un interceptor

```typescript
// cats.controller.ts
@Controller('cats')
@UseInterceptors(LoggingInterceptor) // controlador
export class CatsController {
  @Get()
  @UseInterceptors(LoggingInterceptor) // método
  findAll() {}
}
```

```typescript
// main.ts
app.useGlobalInterceptors(new LoggingInterceptor()); // global, sin DI
```

```typescript
// app.module.ts
@Module({
  providers: [{ provide: APP_INTERCEPTOR, useClass: LoggingInterceptor }], // global, con DI
})
export class AppModule {}
```

|Nivel|Alcance|¿Permite DI?|
|---|---|---|
|Método|Una ruta|Sí, pasando la clase|
|Controlador|Todas sus rutas|Sí, pasando la clase|
|Global en `main.ts`|Toda la app|No|
|Global con `APP_INTERCEPTOR`|Toda la app|Sí|

- `@UseInterceptors()` se importa de `@nestjs/common`.
- No existe nivel de parámetro: el interceptor envuelve el handler completo.
- Pasar la **clase** permite inyección de dependencias; pasar una instancia (`new LoggingInterceptor()`) no.
- `APP_INTERCEPTOR` es global sin importar en qué módulo se declare; lo recomendable es registrarlo en el módulo donde está definido el interceptor.

## Posición en el ciclo de la petición

1. Middleware (antes)
2. Guards
3. Interceptores (antes)
4. Pipes
5. **Handler**
6. Interceptores (después)
7. Middleware (después)

- Guards y pipes actúan solo a la entrada.
- Middleware e interceptores envuelven al handler.
- Las excepciones lanzadas en cualquier paso las maneja la capa de exception filters.

## Interceptor vs middleware

Ambos pueden actuar antes y después, y comparten el patrón de cadena. Se diferencian en **qué ven** y **cuándo corren**.

| |Middleware|Interceptor|
|---|---|---|
|Objeto con el que trabaja|`req`/`res` de la plataforma (Express, Fastify)|`ExecutionContext`|
|¿Conoce el handler?|No, corre antes de resolverlo|Sí, puede leer su metadata|
|Qué ve de la respuesta|La respuesta HTTP, ya armada|El valor retornado por el handler|
|"Después" fiable|Solo con `res.on('finish')`|Sí, ligado al resultado del handler|
|Posición|Antes de los guards|Después de los guards|
|Otros transportes|No|Sí (GraphQL, WebSockets, microservicios)|

### El mismo log, de dos formas

```typescript
// logger.middleware.ts
use(req: Request, res: Response, next: NextFunction) {
  const start = Date.now();
  res.on('finish', () => {
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - start}ms`);
  });
  next();
}
// salida: POST /cats 201 12ms
```

```typescript
// logging.interceptor.ts
intercept(context: ExecutionContext, next: CallHandler) {
  const start = Date.now();
  const name = `${context.getClass().name}.${context.getHandler().name}`;

  return next.handle().pipe(
    tap(result => console.log(`${name} -> ${JSON.stringify(result)} (${Date.now() - start}ms)`)),
  );
}
// salida: CatsController.create -> {"id":7,"name":"Tom"} (12ms)
```

El middleware ve HTTP puro (método, URL, estado). El interceptor ve qué método corrió y qué retornó.

### Por qué `next()` del middleware no da un "después" fiable

En Express, `next()` es una llamada síncrona que no devuelve nada esperable. Con un handler asíncrono, retorna **antes de que el handler termine**:

```typescript
// logger.middleware.ts
use(req: Request, res: Response, next: NextFunction) {
  console.log('1. antes');
  next();
  console.log('2. después de next()'); // se imprime antes de que el handler termine
}
```

En ASP.NET Core o Koa, `await next()` sí espera al resto de la cadena. En Express, `next()` sirve para pasar el control o cortar la cadena; el "después" real se obtiene del evento `finish` del `res`.

### Cuándo conviene cada uno

|Necesidad|Pieza|
|---|---|
|Cabeceras, CORS, compresión, cookies, librerías del ecosistema Express (`helmet`, `cors`, `compression`)|Middleware|
|Identificar al usuario (token → `request.user`) antes de que los guards decidan|Middleware|
|Cortar peticiones temprano (rate limit, modo mantenimiento) sin ejecutar guards ni pipes|Middleware|
|Logs de acceso que incluyan las peticiones rechazadas por un guard|Middleware|
|Lógica por ruta según la metadata del handler|Interceptor|
|Ver o transformar el valor que retorna el handler|Interceptor|
|Reemplazar el handler (caché) o mapear sus errores|Interceptor|

**Un interceptor corre después de los guards**, por lo que no puede preparar nada que un guard necesite (como `request.user`) ni registrar las peticiones que un guard rechazó. Por eso la autenticación suele resolverse en middleware y la autorización en un guard.

## Cuidados

- `tap()` no se ejecuta si el handler lanza una excepción. Para cubrir ese caso se usa un observer con callback `error` o `finalize()`.
- "Después del handler" no equivale a "después de enviar la respuesta". El interceptor actúa sobre el valor retornado, antes de serializarlo; el envío efectivo solo lo confirma `res.on('finish')`.
- `tap()` con una función `async` dispara el trabajo sin esperarlo y sus errores no pasan por la capa de excepciones. Para que la respuesta espere, se encadena con `mergeMap`.
- El mapeo de respuesta no funciona si el handler inyecta `@Res()` y responde por su cuenta. Para combinarlos se activa la opción `passthrough`.
- Un timeout corta el stream, pero no aborta el trabajo ya iniciado (por ejemplo, una consulta pendiente a la base de datos). Si hay que liberar recursos, se hace antes de lanzar `RequestTimeoutException`.
- En una aplicación híbrida, `useGlobalInterceptors()` no se aplica por defecto a los microservicios conectados.

## Cuándo usar un interceptor

- Lógica transversal que envuelve al handler: logging por handler, métricas, formato uniforme de respuesta, caché, timeouts, mapeo de errores, auditoría.
- Reglas que dependen de la metadata de la ruta (`@Audit()`, `@Cacheable()`).
- No para decidir si la petición entra: eso corresponde a un guard.
- No para validar o transformar los datos de entrada: eso corresponde a un pipe.
- No para lo que debe estar listo antes de los guards: eso corresponde a un middleware.