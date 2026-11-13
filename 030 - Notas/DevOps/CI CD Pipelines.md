---
estado: semilla
tags:
- stack/infra
- tipo/concepto
created: 2026-08-14
updated: 2026-08-14
---

# CI CD Pipelines

Pipelines de **integración y despliegue continuo**: la secuencia automatizada de pasos que lleva el código desde el repositorio hasta producción.

## Etapas típicas
1. **Build**: compilar y empaquetar (JAR, DLL, imagen [[Docker]]).
2. **Test**: pruebas unitarias, de integración y e2e ([[Selenium]], Appium, Postman).
3. **Publicar**: subir el artefacto a un registro/paquete.
4. **Desplegar**: aplicar en entornos (staging → prod).
5. **Verificar**: [[Smoke Test]] y [[Health Check]] post-deploy.

## Relacionado
- [[CI CD]] — concepto general.
- [[Pipeline ideal para despliegue]] — diseño de la pipeline.
- [[Técnicas de Deployment en Producción]] — estrategias como canary o blue-green.
