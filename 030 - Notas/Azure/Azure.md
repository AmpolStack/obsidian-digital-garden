---
status: seed
tags:
  - stack/infra
  - type/moc
created: 2026-02-07
updated: 2026-08-14
---

# Azure

Plataforma de **nube pública** de Microsoft. Map of Content de todos los conceptos de Azure del vault.

## Fundamentos
- [[Organización de Azure]] — estructura de cuentas y suscripciones.
- [[Regiones en Azure]] — datacenters geográficos.
- [[Modelo de responsabilidad Compartida en Azure]] — qué administra el proveedor y qué el cliente.

## Conceptos y prácticas
- [[Smoke Test]] — verificación post-deploy.
- [[Migraciones Backward-compatible]] — migraciones sin corte.
- [[Health Check]] — señalización de estado en Azure.

## Entidades
- [[Resource Group en Azure]] — agrupación lógica de recursos.
- [[App Service Plan en Azure]] — capacidad de cómputo → ver [[Plan de Azure]].
- [[Definición y uso de los Diagnostics]] — telemetría y diagnóstico.
- [[WebApp]] — hospedaje PaaS de aplicaciones web.

## Relación con el resto del vault
- Despliega aplicaciones del [[Backend]] ([[ASP.NET]], [[Spring Boot]]).
- Su operación se vigila con [[Monitorización]] y [[Observabilidad]].
- Es el servicio principal del [[Roadmap]] de infraestructura.
