---
estado: seed
tags:
  - stack/observabilidad
  - type/concept
created: 2026-06-02
updated: 2026-06-02
---

Es una UI que permite visualizar el comportamiento general de toda un producto de software, allí conviven visualmente los datos de todas las métricas, trazas y logs obtenidos en cada una de las aplicaciones y servicios registrados, se refieren a ella como un "*Dashboard* operativo".

En [[Docker]] se instancia de la siguiente manera:
```yml
grafana: 
	image: grafana/grafana:latest 
	container_name: grafana 
	ports: 
		- "3000:3000" 
	environment: 
		- GF_SECURITY_ADMIN_USER=admin 
		- GF_SECURITY_ADMIN_PASSWORD=admin 
	volumes: 
		- grafana-data:/var/lib/grafana 
	depends_on: 
		- prometheus 
		- loki 
		- zipkin 
	networks: - observability
```

En el ejemplo [[Grafana]] utiliza cómo fuentes a [[Prometheus]], [[Loki]] y [[Zipkin]], sin embargo es compatible con prácticamente toda la variedad de herramientas para este propósito.

---
## Setup
Grafana por defecto no sabe qué fuentes debe buscar, por ende hay que realizar dicha configuración, y para dicha tarea tiene 2 opciones:
### 1. Manual esde la UI
Entras a `http://localhost:3000` y vas a:
```
Settings → Data Sources → Add new datasource
```

Y agregas sus fuentes:
```
Prometheus → URL: http://prometheus:9090
Loki       → URL: http://loki:3100
Zipkin     → URL: http://zipkin:9411
```
En este ejemplo se usa el nombre del contenedor como `hostname` porque están en la misma red Docker.

---

### 2. Automático con provisioning (recomendada)

Grafana tiene un sistema de provisioning que lee archivos YAML al arrancar y configura los datasources automáticamente. Así no tienes que configurar nada a mano cada vez que levantes el entorno:
```
docker-compose.yml
prometheus.yml
grafana/
  └── provisioning/
        └── datasources/
              └── datasources.yml    ← aquí defines los datasources
```

El archivo `datasources.yml`:
```yaml
apiVersion: 1

datasources:

  - name: Prometheus
    type: prometheus
    url: http://prometheus:9090
    isDefault: true
    editable: true

  - name: Loki
    type: loki
    url: http://loki:3100
    editable: true
    jsonData:
      derivedFields:
        # esto es lo importante — correlación logs → trazas
        - name: TraceID
          matcherRegex: '\[.+,(\w+),\w+\]'  # extrae el traceId del log
          url: '$${__value.raw}'
          datasourceUid: zipkin  # abre la traza en Zipkin al hacer click

  - name: Zipkin
    type: zipkin
    uid: zipkin
    url: http://zipkin:9411
    editable: true
```

Y en el `docker-compose.yml` montas esa carpeta como volumen:
```yaml
grafana:
  image: grafana/grafana:latest
  ports:
    - "3000:3000"
  environment:
    - GF_SECURITY_ADMIN_USER=admin
    - GF_SECURITY_ADMIN_PASSWORD=admin
  volumes:
    - grafana-data:/var/lib/grafana
    - ./grafana/provisioning:/etc/grafana/provisioning  # ← aquí
  depends_on:
    - prometheus
    - loki
    - zipkin
```

---
### Lo más importante del datasources.yml
El bloque `derivedFields` en Loki es la clave de la correlación:
```yaml
derivedFields:
  - name: TraceID
    matcherRegex: '\[.+,(\w+),\w+\]'  # busca el traceId en cada línea de log
    url: '$${__value.raw}'
    datasourceUid: zipkin
```
Esto le dice a Grafana que cuando muestre un log, busque el `traceId` en el texto usando el regex, y genere un botón que al hacer click abre directamente esa traza en Zipkin. Es lo que conecta los tres pilares visualmente.