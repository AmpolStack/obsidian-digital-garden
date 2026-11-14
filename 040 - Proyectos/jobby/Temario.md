---
estado: seed
tags:
  - type/project
created: 2026-04-12
updated: 2026-04-12
---

### Descripción
Se refiere a todos los temas que son necesarios de tratar en la documentación técnica, para explicar las decisiones de negocio y las decisiones técnicas.


- [ ] Qué arquitectura se escogió (y pq hexagonal) y como se aplica
- [ ] Qué es shared y por qué vale la pena incluir un paquete o multiples paquetes compartidos y como hacer para respetar la arquitectura
- [ ] Cómo funciona el `packaging=pom` y como utilizarlo
- [ ] Cómo se utiliza el versionado compartido de paquetes (pq es y no es optimo para microservicio: pq se acoplan las versiones independientes, pero se aumenta la compatibilidad) por medio de `pluginManagement`, `dependenciesManagement`, `repositoriesManagement`
- [ ] Funcionamiento del META-INF en spring y como configurar Beans compartidos
- [ ] Qué son los `searchable` y por qué utilizar hashing en campos encriptados con necesidad de busqueda
- [ ] Cómo almacenar datos encriptados y hasheados en BDD (opciones y preferencias)
- [ ] Algoritmos utilizados y preferencias (AES256, SHA256, HMAC256) y sus configs (GCM), lo mismo para hashing
- [ ] Limitaciones del algoritmo de Bcrypt
- [ ] Utilizar encriptación y hashing por medio del mapper sin romper la arquitectura hexagonal `SecuredPropertyWrapper`

