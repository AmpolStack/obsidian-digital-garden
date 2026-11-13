---
estado: semilla
tags:
- stack/observabilidad
- tipo/concepto
created: 2026-06-02
updated: 2026-06-02
---

Se basa en los [[KPIs]] de un negocio para generar información relevante, no se considera de forma directa como un componente de la [[Monitorización]] sin embargo suele integrarse de la misma forma y darse en entornos de un servidor único o un servidor centralizado.

---

Las hay de varios tipos: 
### 1. Counter 
Mide la cantidad de veces que se invoca.
```java
// simple
meterRegistry.counter("user.registered").increment();

// con tags para filtrar
meterRegistry.counter("user.login.failed",
    "reason", "invalid_password"  // o "account_locked", "user_not_found"
).increment();
```

>  **Pregunta:** ¿cuántas veces ocurrió X?
>  **Ejemplos:** registros, logins, errores, emails enviados
>  

### 2. Timer
Mide duración y cuenta ocurrencias simultáneamente.
```java
// mide un bloque
meterRegistry.timer("email.code.generation")
    .record(() -> generateCode());

// mide manualmente
Timer.Sample sample = Timer.start(meterRegistry);
// ... tu operación ...
sample.stop(meterRegistry.timer("db.user.save"));
```

Lo interesante del Timer es que automáticamente te da tres métricas en una:
```
email_code_generation_count   → cuántas veces se ejecutó
email_code_generation_sum     → tiempo total acumulado
email_code_generation_max     → el máximo registrado
```

Y en Grafana puedes calcular el percentil:
```
# tiempo que tarda el 95% de las operaciones
histogram_quantile(0.95, email_code_generation)
```

> **Pregunta:** ¿Cuánto tarda X?
> **Ejemplos:** generación de códigos, consultas a DB, llamadas externas


### 3. Guage
Refleja un valor en tiempo real, puede subir y bajar
```java
// valor atómico que Micrometer observa automáticamente
AtomicInteger activeUsers = new AtomicInteger(0);
meterRegistry.gauge("users.active", activeUsers);

// cuando cambia el valor, Micrometer lo detecta solo
activeUsers.incrementAndGet(); // usuario entra
activeUsers.decrementAndGet(); // usuario sale
```

> **Pregunta:** ¿Cuánto hay ahora mismo de X?
> **Ejemplos:** usuarios activos, tamaño de cola, conexiones abiertas


### 4. DistributionSummary
Como el Timer pero para valores que no son tiempo
```java
meterRegistry.summary("user.profile.completeness")
    .record(85.5); // porcentaje de completitud del perfil
```

> **Pregunta:** ¿cómo se distribuyen los valores de X?
   **Ejemplos:** tamaño de archivos, porcentajes, montos

---

## En tu API cuál usar para qué

```
user.registered              → Counter
user.login.failed            → Counter  con tag reason
email.change.requested       → Counter
email.change.invalid_code    → Counter
email.change.completed       → Counter
token.expired                → Counter  con tag type
db.user.save                 → Timer    (si quieres medir más allá de lo automático)
users.active                 → Gauge    (si tienes sesiones)
```