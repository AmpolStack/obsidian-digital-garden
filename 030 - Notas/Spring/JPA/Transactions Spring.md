---
status: seed
tags:
  - stack/backend
  - type/concept
created: 2025-08-02
updated: 2026-04-06
---

# PROPAGATION:

| Propagation          | ¿Qué pasa si ya hay una transacción activa?                      | Comportamiento                      |
| -------------------- | ---------------------------------------------------------------- | ----------------------------------- |
| `REQUIRED` (default) | Se **usa la misma**.                                             | método B se une a la transacción A. |
| `REQUIRES_NEW`       | Se **suspende la anterior** y se **crea una nueva**.             | B es independiente de A.            |
| `NESTED`             | Usa la misma pero crea un **savepoint** (punto de restauración). | Se puede hacer rollback parcial.    |
| `SUPPORTS`           | Si hay una transacción, se une. Si no, ejecuta sin transacción.  |                                     |
| `NOT_SUPPORTED`      | Ejecuta **fuera** de toda transacción.                           |                                     |
| `NEVER`              | Lanza error si ya hay una transacción.                           |                                     |
| `MANDATORY`          | Lanza error si **no** hay una transacción.                       |                                     |

# INSOLATION
| Problema                | ¿Qué ocurre?                                                                                              |
| ----------------------- | --------------------------------------------------------------------------------------------------------- |
| **Dirty read**          | Transacción A lee un valor **no confirmado** por B.                                                       |
| **Non-repeatable read** | Transacción A lee un valor, y en la segunda lectura **ve un valor diferente**.                            |
| **Phantom read**        | Transacción A hace una consulta y luego otra que devuelve **más filas** (otras transacciones insertaron). |

## NIVELES DE ERROR

| Nivel              | Protege contra...                  | Más lento pero más seguro  |
| ------------------ | ---------------------------------- | -------------------------- |
| `READ_UNCOMMITTED` | ❌ Dirty read                       | ❌ Más rápido pero riesgoso |
| `READ_COMMITTED`   | ✅ Dirty read                       | ✅ Standard en muchos DBs   |
| `REPEATABLE_READ`  | ✅ Dirty + Non-repeatable           | ✅ Mejora la consistencia   |
| `SERIALIZABLE`     | ✅ Dirty + Non-repeatable + Phantom | 🔒 Máxima protección       |
