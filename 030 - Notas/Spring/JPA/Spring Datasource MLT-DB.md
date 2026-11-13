---
estado: semilla
tags:
- stack/backend
- tipo/concepto
created: 2026-08-14
updated: 2026-11-12
---

# Spring Datasource MLT-DB

Documentación de las conexiones y datasources usados en el proyecto con bases de datos en Spring Boot (MLT = proyecto/BD con múltiples datasources).

## Configuración típica
```yaml
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/mlt-db
    username: app
    password: secret
```
## Múltiples datasources
- Separar por paquete con `@EnableJpaRepositories` indicando `entityManagerFactoryRef` y `transactionManagerRef`.

## Relacionado
- [[JPA]] y [[Transactions Spring]]
