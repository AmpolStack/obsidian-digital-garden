---
status: seed
tags:
  - stack/infra
  - type/concept
created: 2026-01-29
updated: 2026-04-06
---

Cuando una aplicación corre y se encuentra en ***Runtime*** se deben tener en cuenta diversos factores que pueden resultar negativos para el negocio o la lógica de la aplicación:
- Sesiones sin **drenar**.
- Tiempo en ***Downtime***
- Perdida de información o procesos en transacciones.

Por lo mismo, se han creado técnicas las cuales permiten alivianar estas problemáticas.

> Todas ellas se resuelven haciendo uso de más infraestructura, de forma que estas técnicas se centran normalmente en los deployment de producción, pues son los únicos que suelen merecer la pena con respecto al gasto logístico, de infraestructura o de personal.

# Técnicas para el ***Runtime*** en producción
En este contexto, se llevan a cabo 2 principales:
- [[Blue Green Deployment]]
- [[Canary Deployment]]

> Debido a que las mismas requieren una infraestructura específica para su ejecución, no todos los entornos tienen una implementación precisa para dicha técnica, por ende requieren su implementación manual.

![[Deployment tecnics.png|960x471]]