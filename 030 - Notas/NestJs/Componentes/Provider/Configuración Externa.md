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
Cuando configuras librerías externas como JWT o TypeORM, necesitas que NestJS cargue primero el `.env` antes de inicializar el módulo externo. Para eso se usa `registerAsync` / `forRootAsync` con `useFactory`:

```ts
// src/auth/auth.module.ts
import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';

@Module({
  imports: [
    JwtModule.registerAsync({
      inject: [ConfigService], // 1. Espera e inyecta el provider de configuración
      useFactory: (config: ConfigService) => ({
        // 2. Construye el provider externo JwtService usando las variables ya cargadas
        secret: config.getOrThrow<string>('JWT_SECRET'),
        signOptions: { expiresIn: '1h' },
      }),
    }),
  ],
})
export class AuthModule {}
```

De este modo, los tres tipos de providers quedan desacoplados: los **externos** reciben sus credenciales desde los de **configuración**, y tus **servicios propios** consumen ambos desde el constructor sin conocer de dónde salen los valores.
