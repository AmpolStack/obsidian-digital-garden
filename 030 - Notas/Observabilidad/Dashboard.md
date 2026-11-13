---
estado: semilla
tags:
- stack/observabilidad
- tipo/concepto
created: 2026-08-14
updated: 2026-08-14
---

# Dashboard

Panel visual que **centraliza** y presenta en una sola vista los datos de un sistema: métricas, logs y alertas en tiempo real.

## Qué contiene
- Gráficas de [[Métricas]] (CPU, latencia, errores).
- Estado de los [[Health Check]].
- Resumen de [[Logs]] y [[Trazas]].
- **KPIs** relevantes del negocio → ver [[KPIs]].

## Herramientas
- **Grafana** — estándar con Prometheus, Loki y Zipkin → ver [[Grafana]].
- Azure Monitor / Application Insights.
- Kibana (ELK).

## Relacionado
- Es el "repositorio central" de la [[Observabilidad]].
- Complementa la [[Monitorización]] del sistema.
