---
estado: seed
tags:
  - stack/backend
  - type/concept
created: 2026-08-14
updated: 2026-08-14
---

# Spring Boot

Framework del ecosistema **Spring** para crear aplicaciones web y microservicios en [[Java]] con configuración automática y servidor embebido.

## Núcleo
- [[Beans]] — objetos gestionados por el contenedor de *inversión de control* e inyección de dependencias.
- [[Bean Validator API]] — validación de datos con anotaciones (`@Valid`, `@NotNull`...).
- [[Fail Fast Spring Boot]] — fallar rápido ante configuración inválida.

## Persistencia
- [[JPA]] — mapeo objeto-relacional.
- [[Transactions Spring]] — control transaccional.
- [[Spring Datasource MLT-DB]] — datasources.

## Seguridad
- [[CORS Implementation]]
- [[Jwt Gateway]]
- [[Authentication with AES]]

## Cloud
- [[Spring Cloud Gateway]] — gateway / routing de microservicios.

## Testing
- [[JUnit]] — framework de pruebas unitarias.
- [[Mockito]] — mocking.

## Observabilidad
- [[Observabilidad en Spring]] — Actuator, Micrometer, Prometheus, Grafana, Loki, Zipkin.

## Spring y otras áreas
- La observabilidad de Spring se integra con la estrategia general de [[Observabilidad]] y [[Monitorización]].
