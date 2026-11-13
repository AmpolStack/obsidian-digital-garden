---
estado: semilla
tags:
- stack/observabilidad
- tipo/concepto
created: 2026-06-02
updated: 2026-06-02
---

Tarea similar a [[Prometheus]] pero con Trazas.

En [[Docker]] se declara de la siguiente forma:
```yml
zipkin: 
	image: openzipkin/zipkin:latest 
	container_name: zipkin 
	ports: 
		- "9411:9411" 
	networks: 
		- observability
```

Y se configura en el `application.yml` de la siguiente manera:
```yml
management:
	zipkin: 
		tracing: 
			endpoint: http://localhost:9411/api/v2/spans
```