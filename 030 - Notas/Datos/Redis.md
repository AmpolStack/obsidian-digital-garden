---
estado: seed
tags:
  - stack/datos
  - type/concept
created: 2026-08-14
updated: 2026-08-14
---

# Redis

Base de datos **en memoria** de tipo *key-value*, usada como caché, cola de mensajes (pub/sub) y almacén de sesiones.

## Usos
- **Caché**: acelerar lecturas repetidas.
- **Pub/Sub**: comunicación entre servicios.
- **Sesiones**: persistencia distribuida de sesión.
- **Rate limiting**: control de uso de APIs.

## En el stack
- Se integra con [[Spring Boot]] (Spring Data Redis) y [[ASP.NET]] (IDistributedCache).
- Se ejecuta normalmente con [[Docker]].

## Relacionado
- Complementa a [[Kafka]] para mensajería en tiempo real.
- Ver su uso en el proyecto *jobby*: [[Cambios pertinentes para producción]].
