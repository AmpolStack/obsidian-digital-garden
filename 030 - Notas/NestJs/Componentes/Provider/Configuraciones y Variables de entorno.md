---
status: seed
tags: [type/concept]
created: 2026-11-27
updated: 2026-11-28
banner: https://miro.medium.com/v2/resize:fit:4800/format:webp/0*mxX7vfPgKke5d3fV.png
author: Heyther
banner_position: 34
---
En [[NestJs]] se provee el objeto `ConfigModule`, el cual es un equivalente a un `IOptions<T>` de [[ASP.NET]], en el cual se registran las variables de entorno y los objetos de configuración. Se explicará las formas de interactuar con el mismo en los siguientes puntos:
- [[#1. Registro de variables de entorno|1. Registro de variables de entorno]]
- [[#2. Lectura directa de la Configuración|2. Lectura directa de la Configuración]]
- [[#3. Configuraciones tipadas por dominio|3. Configuraciones tipadas por dominio]]
- [[#4. Validación al arrancar (_Fail-Fast_)|4. Validación al arrancar (_Fail-Fast_)]]


## 1. Registro de variables de entorno
Al ejecutar `ConfigModule.forRoot()`, NestJS busca por defecto un archivo llamado `.env` en **la raíz del proyecto** (al mismo nivel que `package.json`).

- **Si está en otra ruta o tienes varios archivos:** Se especifica con `envFilePath` (si pasas un array, el primero que encuentre tiene prioridad).
    
- **En producción (Docker / Servidores):** Si no existe el archivo `.env`, NestJS no falla; lee automáticamente las **variables de entorno del sistema operativo** (`process.env`). Si existen ambas, la variable del sistema operativo siempre gana.
 
```ts
// src/app.module.ts
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true, // Crea el provider ConfigService disponible en toda la app
      envFilePath: ['.env.local', '.env'], // Opcional: por defecto busca '.env' en la raíz
    }),
  ],
})
export class AppModule {}
```

---
## 2. Lectura directa de la Configuración
Tal y como se hace en [[ASP.NET]] con `IConfiguration`, *Nest* permite vez activado `ConfigModule.forRoot({ isGlobal: true })`, puedes inyectar `ConfigService` en cualquier servicio de tu **Categoría 1**:

```ts
// src/auth/auth.service.ts
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthService {
  constructor(private readonly configService: ConfigService) {}

  obtenerConfiguracion() {
    // Retorna string | undefined
    const puerto = this.configService.get<number>('PORT', 3000);

    // Lanza un error si la variable no existe (ideal para claves obligatorias)
    const secreto = this.configService.getOrThrow<string>('JWT_SECRET');

    return { puerto, secreto };
  }
}
```

## 3. Configuraciones tipadas por dominio
Al igual que en [[ASP.NET]] con `IOptions<T>` haciendo uso de `Configure<T>`, *Nest* provee un mecanismo similar para evitar escribir strings como `'STRIPE_KEY'` por toda la aplicación, agrupas las variables en un archivo dedicado. `registerAs` crea una función con un identificador interno (`.KEY`, se crea automáticamente, no manual) que `ConfigModule` convierte en un Provider inyectable.

**Paso A: Crear el archivo de configuración**
```ts
// src/config/stripe.config.ts
import { registerAs } from '@nestjs/config';

export default stripeConfig = registerAs('stripe', () => ({
  apiKey: process.env.STRIPE_KEY ?? '',
  moneda: process.env.STRIPE_CURRENCY ?? 'USD',
}));
```

**Paso B: Registrarlo en el módulo (globalmente o solo en su módulo)**
```ts
// src/pagos/pagos.module.ts
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { stripeConfig } from '../config/stripe.config';
import { PagosService } from './pagos.service';

@Module({
  imports: [
    // Registra stripeConfig como un Provider dentro de PagosModule
    // (También podrías pasarlo en AppModule dentro de ConfigModule.forRoot({ load: [stripeConfig] }))
    ConfigModule.forFeature(stripeConfig),
  ],
  providers: [PagosService],
})
export class PagosModule {}
```

**Paso C: Inyectarlo en el servicio con autocompletado**
```ts
// src/pagos/pagos.service.ts
import { Inject, Injectable } from '@nestjs/common';
import { ConfigType } from '@nestjs/config';
import stripeConfig from '../config/stripe.config';

@Injectable()
export class PagosService {
  constructor(
    @Inject(stripeConfig.KEY)
    private readonly stripe: ConfigType<typeof stripeConfig>,
  ) {}

  cobrar() {
    // Tipado estricto sin usar .get('...')
    return `Cobrando en ${this.stripe.moneda} con clave ${this.stripe.apiKey}`;
  }
}
```

---
## 4. Validación al arrancar (_Fail-Fast_)
Tal y como en [[Spring Boot]] donde se usa `@Validated` en objetos de configuración, en *NestJs* si falta una variable crítica en el `.env`, puedes hacer que se aborte el inicio antes de levantar el servidor:

```ts
// src/app.module.ts
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: (env: Record<string, unknown>) => {
        if (!env.JWT_SECRET || !env.DATABASE_URL) {
          throw new Error('Faltan variables obligatorias: JWT_SECRET o DATABASE_URL');
        }
        return env;
      },
    }),
  ],
})
export class AppModule {}
```
