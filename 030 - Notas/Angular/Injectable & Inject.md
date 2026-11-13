---
estado: semilla
tags:
- stack/frontend
- tipo/concepto
created: 2026-08-14
updated: 2026-11-12
---

# Injectable & Inject

Mecanismo de **inyección de dependencias (DI)** de [[Angular]] que permite compartir instancias de [[Services]] sin crearlas manualmente.

## Injectable
`@Injectable()` marca una clase como dependencia inyectable y define su alcance.

```ts
@Injectable({ providedIn: 'root' })
export class LogService { ... }
```

## Inject
`inject()` permite obtener una dependencia en cualquier contexto (función, guard, interceptor).

```ts
const log = inject(LogService);
```

O por constructor:
```ts
constructor(private log: LogService) { }
```

## Relacionado
- [[Services]] — las clases que se inyectan.
- [[Beans]] — equivalente en [[Spring Boot]].
