---
estado: seed
tags:
  - stack/datos
  - type/moc
created: 2026-08-14
updated: 2026-08-14
---

# Debezium

Conector de **Change Data Capture (CDC)**: observa los cambios (insert/update/delete) en una base de datos y los publica como eventos en [[Kafka]].

## Contenido
- [[Debezium Commands]] — comandos y uso.
- [[CONFIGURATION]] — configuración del conector.

## Flujo típico
```
Base de datos → Debezium (conector) → Kafka → consumidores
```

## Relacionado
- [[Kafka]] — plataforma de eventos receptora.
- [[Docker]] — despliegue del stack.
- Proyecto *jobby*: ver [[Kafka Bootstrapping]] y [[Cambios pertinentes para producción]].
