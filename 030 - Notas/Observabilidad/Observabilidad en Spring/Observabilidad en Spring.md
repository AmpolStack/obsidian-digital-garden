---
estado: seed
tags:
  - stack/observabilidad
  - type/moc
created: 2026-06-02
updated: 2026-06-02
---

En [[Spring Boot]] la [[Observabilidad]] se desarrolla por medio de estrategias que son estandar, y además haciendo uso de servicios terceros que hoy día son igualmente estandar.

Para implementar una estrategia de observabilidad se deben tener en cuenta varios elementos, como son los siguientes:
- ***[[Micrometer]]:*** Motor de métricas nativo el cual mide datos claves y puntuales en el servidor.
- ***[[Actuator]]***:  Mecanismo de ***Spring*** configurable en el `application.yml` tiene la función de exponer los datos de *Micrometer* en rutas HTTP, como: 
```
/actuator/health      → está viva la app? está bien conectada a DB y Redis?
/actuator/metrics     → lista de todas las métricas disponibles
/actuator/prometheus  → las métricas en formato que Prometheus entiende
/actuator/info        → información de la app (versión, build, git commit)
/actuator/env         → variables de entorno activas
/actuator/loggers     → niveles de log activos, puedes cambiarlos en caliente
```
- ***[[Prometheus]] (o similares):*** Es un servicio externo que tiene la tarea de almacenar las métricas de multiples fuentes (servicios). Este se puede configurar por medio del archivo `prometheus.yml`.
- ***[[Loki]] (o similares)***: Tarea similar a *Prometheus pero con logs*, normalmente se usa utilizándolo como *proxie* de logback (logger nativo de *Spring*) o similares.
- ***[[Zipkin]] (o similares)***: Tarea similar a [[Prometheus]] pero con Trazas.
- ***[[Grafana]] (o similares):*** Es una UI que permite visualizar el comportamiento general de toda un producto de software, allí conviven visualmente los datos de todas las métricas, trazas y logs obtenidos en cada una de las aplicaciones y servicios registrados, se refieren a ella como un "*Dashboard* operativo".