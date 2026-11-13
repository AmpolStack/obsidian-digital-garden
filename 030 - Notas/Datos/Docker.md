---
estado: semilla
tags:
- stack/datos
- tipo/concepto
created: 2026-08-14
updated: 2026-08-14
---

# Docker

Plataforma para empaquetar aplicaciones y sus dependencias en **contenedores** ligeros y portables.

## Conceptos clave
- **Imagen**: plantilla inmutable (`Dockerfile`, `docker build`).
- **Contenedor**: instancia en ejecución de una imagen (`docker run`).
- **Docker Compose**: orquesta múltiples contenedores con `docker-compose.yml`.
- **Volúmenes y redes**: persistencia y comunicación entre contenedores.

## Uso en el stack
- Despliegue local de servicios como [[Kafka]], [[Redis]] o bases de datos.
- Base de orquestación como Kubernetes / AKS.

## Relacionado
- [[Kafka]] y [[Debezium]] suelen ejecutarse en contenedores.
- El despliegue en producción se ve en [[Técnicas de Deployment en Producción]] y [[CI CD]].
