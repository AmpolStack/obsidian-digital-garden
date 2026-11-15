---
status: seed
tags:
  - stack/observabilidad
  - type/concept
created: 2026-06-02
updated: 2026-06-02
---

Es un servicio de centralización generalizada de Logs, funciona como un servidor externo y de fácil navegación.
Se instancia en [[Docker]] de la siguiente forma:
```yaml
zipkin: 
	image: openzipkin/zipkin:latest 
	container_name: zipkin 
	ports: - "9411:9411" 
	networks: 
	- observability
```

Funciona como un proxy para los motores de logs nativos, los observa y los replica, tales como `serilog` o `logback`.

Por ejemplo, para con `logback` se crea el archivo `logback-spring.xml` en la ruta `/src/main/resources` (sea en un modulo *standalone* o en un modulo compartido *shared* para evitar implementar constantemente), que se ve más o menos así:
```xml
<?xml version="1.0" encoding="UTF-8"?>
<configuration>

    <springProperty name="APP_NAME" source="spring.application.name"/>
    <springProperty name="LOKI_URL" source="loki.url" defaultValue="http://localhost:3100"/>

    <!-- Consola -->
    <appender name="CONSOLE" class="ch.qos.logback.core.ConsoleAppender">
        <encoder>
            <pattern>
                %d{HH:mm:ss} %5p [${APP_NAME},%X{traceId},%X{spanId}] %logger{36} - %msg%n
            </pattern>
        </encoder>
    </appender>

    <!-- Loki -->
    <appender name="LOKI" class="com.github.loki4j.logback.Loki4jAppender">
        <http>
            <url>${LOKI_URL}/loki/api/v1/push</url>
        </http>
        <format>
            <label>
                <pattern>app=${APP_NAME},level=%level</pattern>
            </label>
            <message>
                <pattern>
                    %d{HH:mm:ss} %5p [${APP_NAME},%X{traceId},%X{spanId}] %logger{36} - %msg%n
                </pattern>
            </message>
        </format>
    </appender>

    <root level="INFO">
        <appender-ref ref="CONSOLE"/>
        <appender-ref ref="LOKI"/>
    </root>

</configuration>
```