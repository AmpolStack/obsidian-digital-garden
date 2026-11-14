---
estado: seed
tags:
  - stack/observabilidad
  - type/concept
created: 2026-06-02
updated: 2026-06-02
---

Es un motor de métricas nativo el cual mide datos claves y puntuales en el servidor

En [[Spring Boot]] se instala de la siguiente forma:
```xml
<dependency> 
	<groupId>io.micrometer</groupId> 
	<artifactId>micrometer-tracing-bridge-otel</artifactId> 
	</dependency>
```

Sobre el actúan otras dependencias las cuales realizan mediciones, trazas y alertas.

## Telemetría
Adicionalmente en [[Spring Boot]] se suele usar siempre junto con las dependencias de `open-telemetry` para que las trazas funcionen correctamente en el entorno web
 ```xml
 <dependency> 
	 <groupId>io.opentelemetry.instrumentation</groupId> 
	 <artifactId>opentelemetry-instrumentation-bom</artifactId> 
	 <version>2.10.0</version> 
	 <type>pom</type> 
	 <scope>import</scope>
</dependency>
 ``` 

## [[Trazas]]
Expone la clase `Tracer` para realizar trazas manualmente, o para obtener los datos de la misma, como en el siguiente ejemplo:
```java
@Component
@AllArgsConstructor
public class SupportIdProvider {

    private final Tracer tracer;

    public Optional<String> current() {
        var span = tracer.currentSpan();
        if (span == null) return Optional.empty();
        return Optional.of(span.context().traceId());
    }
}
```
Donde se utiliza el objeto para obtener un ID de traza y relacionarlo para con soporte a los clientes.

## [[Métricas]]
Expone la clase `MeterRegistry` para 
```java
// Puerto en dominio
public interface EmailChangeMetrics {
    void requested();
    void invalidCode();
    void completed();
}

// Implementación en infraestructura
@Component
@AllArgsConstructor
public class MicrometerEmailChangeMetrics implements EmailChangeMetrics {

    private final MeterRegistry meterRegistry;

    @Override
    public void requested() {
        meterRegistry.counter("email.change.requested").increment();
    }

    @Override
    public void invalidCode() {
        meterRegistry.counter("email.change.failed",
            "reason", "invalid_code"
        ).increment();
    }

    @Override
    public void completed() {
        meterRegistry.counter("email.change.completed").increment();
    }
}
```

