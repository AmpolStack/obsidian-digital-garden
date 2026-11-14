---
estado: seed
tags:
  - stack/backend
  - type/moc
created: 2026-08-14
updated: 2026-08-14
---

# JPA

*Java Persistence API*. Especificación de [[Java]] para el **mapeo objeto-relacional** (ORM), gestionada en Spring por **Hibernate**.

## Conceptos
- **Entidades**: clases anotadas con `@Entity` que mapean a tablas.
- **Repositorios**: interfaces con `Spring Data JPA` (`JpaRepository<T, ID>`).
- **Queries**: `findBy...`, JPQL y *native queries*.

## Transacciones
- [[Transactions Spring]] — manejo con `@Transactional`.

## Datasources
- [[Spring Datasource MLT-DB]] — configuración de conexión.
