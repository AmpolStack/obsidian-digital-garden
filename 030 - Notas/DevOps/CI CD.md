---
status: seed
tags:
  - stack/infra
  - type/concept
created: 2026-08-14
updated: 2026-08-14
---

# CI CD

*Continuous Integration / Continuous Delivery (y Deployment)*. Práctica de automatizar la integración, prueba y entrega del código.

## CI (Integración Continua)
- Cada cambio se integra y **prueba automáticamente** (build + unit tests).
- Objetivo: detectar errores temprano.

## CD (Entrega / Despliegue Continuo)
- **Delivery**: el artefacto queda listo para desplegar.
- **Deployment**: el despliegue a producción es automático.

## Herramientas
- GitHub Actions, Azure DevOps, Jenkins, GitLab CI.

## En el stack
- Los *pipelines* se describen en [[CI CD Pipelines]].
- Integra con [[Pipeline ideal para despliegue]] y las [[Técnicas de Deployment en Producción]].
- Los smoke tests corren al final del pipeline → ver [[Smoke Test]] y [[Selenium]].
