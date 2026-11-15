---
status: seed
tags:
  - stack/observabilidad
  - type/moc
created: 2026-06-02
updated: 2026-06-02
---

La *Observabilidad* responde a una estrategia para asegurar la visibilidad de un software para con su estado actual (funcionamiento, operatividad, [[Métricas]], performance...etc.)

Se enfoca especialmente en responder preguntas relacionadas a cómo están operando los sistemas dentro de la estrategia, se vale de 2 componentes fundamentales que lo integran.
- [[Monitorización]]: Hace uso de sus bonanzas para conocer el estado de un servidor en particular, e integra todos los registros obtenidos en un repositorio central para conocer el estado general de las cosas.
- [[Métricas]]: Se basa en los [[KPIs]] de un negocio para generar información relevante, no se considera de forma directa como un componente de la [[Monitorización]] sin embargo suele integrarse de la misma forma y darse en entornos de un servidor único o un servidor centralizado.
- ***Repositorio Central***: Se refiere exactamente a un centro principal del cual consume toda la información generada por los puntos anteriores y la centraliza en una fuente común, de forma preventiva, interventora y resolutiva. Suele expresarse en forma de [[Dashboard]] y se lleva a cabo en entornos de [[SaaS]] o *servidores propios y privados*. 

