---
status: seed
tags:
  - stack/datos
  - type/concept
created: 2026-08-14
updated: 2026-08-14
---

# Relational Database Drivers - ORM - JPA

Resumen de las formas de conectar y mapear **bases de datos relacionales** en el backend.

## Drivers (conectores)
- **.NET**: `Microsoft.EntityFrameworkCore.SqlServer`, `Pomelo.EntityFrameworkCore.MySql` → ver [[Scaffolding]].
- **Java**: `jdbc:postgresql`, `mysql-connector-j`, `ojdbc` (Oracle).

## ORM
- **EF Core** (.NET) — ver [[Scaffolding]].
- **Hibernate** (Java) — implementación de [[JPA]].

## JPA
- [[JPA]] — especificación de mapeo objeto-relacional en Java.
- [[Spring Datasource MLT-DB]] — configuración de datasources en Spring.

## Diferencias
|Aspecto|Driver|ORM / JPA|
|---|---|---|
|Trabaja con|SQL nativo|Objetos y entidades|
|Control|Total|Automatizado|
|Curva de aprendizaje|Baja|Media|
