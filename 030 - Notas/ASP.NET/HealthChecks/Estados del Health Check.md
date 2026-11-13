---
estado: semilla
tags:
- stack/backend
- tipo/concepto
created: 2026-02-09
updated: 2026-04-06
---

Se dice que es ***Healthy*** cuando el App opera correctamente y TODAS SUS DEPENDENCIAS Y SERVICIOS FUNCIONAN BIEN.
- ***Healthy:*** Avisa que está todo correcto, devuelve normalmente un `Status200Ok`.
- ***Degraded:*** Avisa que TODO LO FUNDAMENTAL ESTÁ CORRECTO, sin embargo está sufriendo de rendimiento o servicios no críticos relacionados a la aplicación están con faltas o directamente no funcionan, sin embargo cómo el App opera correctamente aún, devuelve un `Status200OK`.
- ***Unhealthy:*** Avisa que alguna de las dependencias CRITICAS de la aplicación están caídas o no dejan operar correctamente, devuelve un `Status503UnavailableService`
