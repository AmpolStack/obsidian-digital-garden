---
estado: semilla
tags:
- stack/frontend
- tipo/concepto
created: 2026-08-14
updated: 2026-08-14
---

# Services

En [[Angular]], un *service* es una clase reutilizable que centraliza **lógica de negocio, acceso a datos o estado compartido** entre componentes.

## Cómo se crean
```ts
@Injectable({ providedIn: 'root' })
export class UserService {
  getUsers() { return this.http.get<User[]>('/api/users'); }
}
```

## Cómo se usan
- Se inyectan en componentes u otros services por constructor → ver [[Injectable & Inject]].
- El contenedor de DI de Angular registra y resuelve las instancias.

## Relacionado
- [[Components]] — consumen services.
- [[Beans]] — concepto equivalente en [[Spring Boot]] (Java).
