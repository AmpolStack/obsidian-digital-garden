---
estado: semilla
tags:
- stack/observabilidad
- tipo/concepto
created: 2026-06-02
updated: 2026-06-02
---

Mecanismo de ***Spring*** que tiene la función de exponer los datos de *[[Micrometer]]* en rutas `HTTP`, como: 
```
/actuator/health      → está viva la app? está bien conectada a DB y Redis?
/actuator/metrics     → lista de todas las métricas disponibles
/actuator/prometheus  → las métricas en formato que Prometheus entiende
/actuator/info        → información de la app (versión, build, git commit)
/actuator/env         → variables de entorno activas
/actuator/loggers     → niveles de log activos, puedes cambiarlos en caliente
```

Es configurable en el `application.yml` con los siguientes campos:
```yaml
management: 
	endpoints: 
		web: 
			exposure: include: health, metrics, prometheus 
	tracing: 
		sampling: 
			probability: 1.0 # dev: 1.0 — prod: 0.1
```
Donde en `exposure` se define qué endopints exponer, y en `probability` define la cantidad probabilística de trazas que va hacer (cuando un servicio retorna una excepción [[Actuator]] fuerza la traza de forma obligatoria)

