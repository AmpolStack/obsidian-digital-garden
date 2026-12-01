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
#### Módulos dinámicos[#](https://docs.nestjs.com/modules#dynamic-modules)

Los módulos dinámicos le permiten crear módulos que se configuran en tiempo de ejecución. Son útiles cuando los proveedores de un módulo dependen de las opciones proporcionadas por el módulo que lo importa. Por ejemplo, lo siguiente`FeatureFlagsModule` recibe los indicadores de características de la aplicación a través de su método estático`forRoot()`:

```typescript
// características-banderas.módulo.ts
import { DynamicModule, Module } from '@nestjs/common';
import { FEATURE_FLAGS } from './feature-flags.constants.js';
import { FeatureFlagsService } from './feature-flags.service.js';

@Module({
  providers: [FeatureFlagsService],
  exports: [FeatureFlagsService],
})
export class FeatureFlagsModule {
  static forRoot(flags: Record<string, boolean>): DynamicModule {
    return {
      module: FeatureFlagsModule,
      providers: [{ provide: FEATURE_FLAGS, useValue: flags }],
    };
  }
}
```

[El token de inyección es una constante simple (), como se describe en los tokens de proveedores no basados en clases](https://docs.nestjs.com/fundamentals/custom-providers#non-class-based-provider-tokens).`FEATURE_FLAGS``export const FEATURE_FLAGS = 'FEATURE_FLAGS';`[](https://docs.nestjs.com/fundamentals/custom-providers#non-class-based-provider-tokens)

> **Sugerencia**`forRoot()`El método puede devolver un módulo dinámico de forma sincrónica o asincrónica (es decir, mediante un `Promise`).

Las propiedades devueltas`forRoot()` **extienden** (en lugar de anular) los metadatos definidos en el`@Module()` decorador. Por lo tanto, el módulo resultante tiene tanto el proveedor declarado estáticamente como`FeatureFlagsService` el registrado dinámicamente`FEATURE_FLAGS`. Como pertenecen al mismo módulo, el servicio puede inyectar los indicadores:

```typescript
// características-banderas.servicio.ts 
import { Inject, Injectable } from '@nestjs/common';
import { FEATURE_FLAGS } from './feature-flags.constants.js';

@Injectable()
export class FeatureFlagsService {
  constructor(
    @Inject(FEATURE_FLAGS) private readonly flags: Record<string, boolean>,
  ) {}

  isEnabled(flag: string): boolean {
    return this.flags[flag] ?? false;
  }
}
```

El módulo exporta únicamente`FeatureFlagsService` , por lo que las banderas en sí siguen siendo un detalle de implementación del módulo.

Importe y configure`FeatureFlagsModule` lo siguiente:

```typescript
// aplicación.módulo.ts
import { Module } from '@nestjs/common';
import { FeatureFlagsModule } from './feature-flags/feature-flags.module.js';

@Module({
  imports: [
    FeatureFlagsModule.forRoot({
      newCheckout: true,
      betaDashboard: false,
    }),
  ],
})
export class AppModule {}
```

Sólo el módulo que importa`FeatureFlagsModule.forRoot()` puede inyectar`FeatureFlagsService`. Llamar`forRoot()` nuevamente a otro módulo crearía una segunda instancia configurada por separado. Para compartir una sola instancia, configure el módulo una vez y vuelva a exportarlo. Para reexportar un módulo dinámico, enumere la clase de módulo en la matriz`exports`, sin volver a llamar`forRoot()`:

```typescript
// núcleo.módulo.ts 
import { Module } from '@nestjs/common';
import { FeatureFlagsModule } from '../feature-flags/feature-flags.module.js';

@Module({
  imports: [
    FeatureFlagsModule.forRoot({
      newCheckout: true,
      betaDashboard: false,
    }),
  ],
  exports: [FeatureFlagsModule],
})
export class CoreModule {}
```

Cada módulo que importa`CoreModule` ahora puede inyectar`FeatureFlagsService` , y todos comparten los mismos indicadores.

Alternativamente, para registrar un módulo dinámico en el ámbito global, configure la`global` propiedad`true` en el objeto devuelto por`forRoot()` . luego se vuelve inyectable en todas partes, sin importar ningún módulo:`FeatureFlagsService`

```typescript

return {
  global: true,
  module: FeatureFlagsModule,
  providers: [{ provide: FEATURE_FLAGS, useValue: flags }],
};
```

> **Advertencia**Como se mencionó anteriormente, hacer que todo sea global **no es una buena decisión de diseño**.

Las opciones conocidas solo en tiempo de ejecución, como los valores leídos por`ConfigService` , requieren una variante asincrónica de`forRoot()` . El capítulo Módulos dinámicos cubre esto y más.[](https://docs.nestjs.com/fundamentals/dynamic-modules)

> **Sugerencia**Para aprender cómo crear módulos dinámicos altamente personalizables con`ConfigurableModuleBuilder` , consulte la sección Generador de módulos configurables.