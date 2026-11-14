---
estado: seed
tags:
  - stack/infra
  - type/concept
created: 2026-02-07
updated: 2026-04-06
---

En la [[Infraestructura]] Cuando una aplicación crece y realiza mejoras, se tienen que realizar cambios en sus servicios implicados, no solo en el código, si no tambien en por ejemplo, una base de datos.

El problema surge cuando esos cambios "olvidan" inmediatamente las implementaciones anteriores, puesto que estas pueden ser necesarias para un posible *rollback* o una operatividad de varias versiones de la aplicación.

Por ende el concepto de ***Backward-compatible*** hace referencia a la estrategia de convivir con las definiciones nuevas y viejas en una aplicación.

Por ejemplo:
*"Una API de ventas tiene una BDD.
Dentro de ella existe la tabla de usuarios, la cual tiene la propiedad `cedula-de-identidad`.
Sin embargo, el API hoy día requiere de implementar una estrategia que acepte otros números de identidad además de la cédula, por ende se agregan las propiedades `numero-de-identidad` y `tipo-numero-de-identidad`"*

Lo primero en lo que uno puede pensar es en eliminar la propiedad `cedula-de-identidad` cómo parte del proceso de mejora, sin embargo, migrar tan rápidamente de estrategia puede ser contraproducente, puesto que en un escenario critico donde se deba volver a la versión anterior de la aplicación se rompería ya que la BDD no conserva las propiedades usadas en dicha versión.

> En razón de lo anterior es que se promueve la estrategia de "mantener" las propiedades *legacy* en los sistemas, al menos en el corto y mediano plazo, no en todos los sistemas, ni en todos los escenarios, pero si en casos de uso críticos.

# Resumen

En síntesis de acuerdo con la filosofía del ***Backward compatible*** es mejor hacer un:
```sql
-- Migración Backward
ALTER TABLE users ADD 'numero-de-identidad' INT NULL;
```

Que un:
```sql
-- Eliminación de columnas legacy 
ALTER TABLE users DROP COLUMN 'cedula-de-identidad';
-- Agregación de columnas de remplazo 
ALTER TABLE users ADD 'numero-de-identidad' INT NULL;
```

Mucha documentación lo suele definir de la siguiente forma:

**Regla de Oro**
> **Agregar > modificar > eliminar** (en fases)
