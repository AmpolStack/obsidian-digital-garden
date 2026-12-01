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
## Descripción
En [[NestJs]], un *Provider* es el equivalente de un componente propiamente dicho, en *frameworks* como ***Spring Boot*** (con `@Component`, `@Service` y `@Repository`) y ***ASP.NET*** (con `.addTransient()`, `.addScoped()` y `.addSingleton()`) junto con las configuraciones (Objetos de configuración y variables de entorno)

---
## IoC
Es decir, un proveedor es cualquier representación la cual se registre en un **módulo de inyección de dependencias**, comúnmente se reconocen los siguientes tipos genéricos:

| Tipo                 | Equivalencia en *Spring Boot*                           | Equivalencias en *ASP.NET*                           |
| -------------------- | ------------------------------------------------------- | ---------------------------------------------------- |
| Componentes          | `@Component`                                            | `.addScoped()`, `.addTransient()`, `.addSingleton()` |
| Servicios            | `@Service`                                              | `.addScoped()`, `.addTransient()`, `.addSingleton()` |
| Repositorios         | `@Repository`                                           | `.addDatabase()`                                     |
| Configuraciones      | `@Configuration`, `@Bean`                               | `.Configure()`                                       |
| Variables de entorno | `@ConfigurationProperties`, `@Value`, `application.yml` | `appsettings.json`                                   |
Y si bien, esa es la forma común de clasificar entidades en el contexto de **Inyección de dependencias**, en la realidad de [[NestJs]] agrupa algunas de estas y lo divide en 3 categorías:

1. [[Componentes y Servicios]]
2. [[Configuraciones y Variables de entorno]]
3. [[Configuración Externa]]

> Estas no son nada estándar, es mi criterio.

---

## Proveedor opcional
En muchos casos, una configuración, o una entidad es opcional por razones varias, y aún cuando no existe debe poder funcionar el servicio que la invoca, por ende, existe el decorador `@Optional()`, como en el siguiente ejemplo:
```ts

import { Injectable, Optional, Inject } from '@nestjs/common';

@Injectable()
export class HttpService<T> {
  constructor(@Optional() @Inject('HTTP_OPTIONS') private httpClient: T) {}
}

```

> Si se mira detenidamente el ejemplo anterior, a pesar de ser opcional, el tipado no admite `null` o `undefined`, por ende aún siendo opcional, puede estar expuesto a errores en los cuales se acceda a propiedades inexistentes, por ende lo recomendables es agregar el `undefined` (con `private httpClient? : T`) o inyectar una implementación por defecto para evitar errores.