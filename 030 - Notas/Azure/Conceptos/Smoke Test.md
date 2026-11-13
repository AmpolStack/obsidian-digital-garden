---
estado: semilla
tags:
- stack/infra
- tipo/concepto
created: 2026-02-05
updated: 2026-04-06
---

El [[Smoke Test]] tiene una filosofía sencilla:
> Si conectas algo, y sale humo, hay que desconectarlo.

Estos *test* ocurren **SIEMPRE** luego del *deploy*, y en la mayoría de los casos se dan en un  *staging slot*

Por ende está directamente relacionado a los [[Health Check]] y las [[CI CD Pipelines]], además de *test* externos.
Se suelen usar multiples herramientas tanto de testing directo, cómo de automatización para dichas tareas, cómo por ejemplo:

- ***Selenium:*** Framework que permite probar el resultado y el comportamiento de una pagina web de forma totalmente controlada, llegando incluso a poder manipular aspectos relacionados con los protocolos de red, el trafico, comunicación...etc.
- ***Appium:*** Similar a [[Selenium]], este es ligeramente menos versátil en cuanto a profundidad, sin embargo permitiendo testear tambien aplicaciones móviles en IOS y Android, es multiplataforma pues tambien testea web, sin embargo se centra especialmente en tecnologías móviles.
- ***Postman:*** Centrado especialmente en APIs, permite explorar los resultados HTTP de forma directa, entre sus alternativas está ***Insomnia*** y ***CUrl*** (para consola).
- ***Jenkins y Github Actions:*** Son herramientas de [[CI CD]], las cuales permiten ejecutar *test* del código directo de la aplicación, además permite automatizar el testing haciendo uso de las tecnologías anteriores, profesionalmente son los ideales.

Cómo comparación simple muchas veces se dice que 
> "Los smoke test son los *health checks* de una pipeline CI/CD" 

cumplen la misma función pero en un contexto diferente, mientras uno ocurre en un proveedor *cloud* el otro actúa directamente en una *pipeline* de despliegue.
