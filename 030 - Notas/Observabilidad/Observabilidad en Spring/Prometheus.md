---
estado: seed
tags:
  - stack/observabilidad
  - type/concept
created: 2026-06-02
updated: 2026-06-02
---

Es un servicio externo que tiene la tarea de almacenar las métricas de multiples fuentes (servicios). 
Se configura por medio del archivo `prometheus.yml` en la ruta `/` de la siguiente forma:
```yaml
global:  
  scrape_interval: 15s  
  
scrape_configs:  
  - job_name: 'user-service'  
    static_configs:  
      - targets: ['host.docker.internal:8080']  
    metrics_path: '/actuator/prometheus'
```

y se instancia en [[Docker]] de la siguiente forma:
```yml
prometheus: 
	image: prom/prometheus:latest
	container_name: prometheus 
	ports: - "9090:9090" 
	volumes: - ./prometheus.yml:/etc/prometheus/prometheus.yml 
	networks: 
	- observability
```
