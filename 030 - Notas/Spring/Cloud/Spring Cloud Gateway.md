---
estado: seed
tags:
  - stack/backend
  - type/concept
created: 2025-08-24
updated: 2026-04-06
---

# 🔹 1. Estructura básica en `application.yml`

Cuando trabajas con Spring Cloud Gateway, la sección clave es:

```yaml
spring:
  cloud:
    gateway:
      routes:
        - id: my-service        # Identificador único de la ruta
          uri: http://localhost:8081   # Destino al que se redirige el request
          predicates:           # Condiciones para que esta ruta aplique
            - Path=/users/**    # Ejemplo: si el path comienza con /users/
          filters:              # Transformaciones / middlewares
            - StripPrefix=1     # Quita 1 segmento del path
```

---

## 📌 Propiedades explicadas

### `id`

- Nombre único de la ruta.
    
- Se usa para identificarla en logs, métricas, debugging.
    
- **No influye en el enrutamiento**, solo en gestión.
    

### `uri`

- Destino al que Gateway enviará la request.
    
- Puede ser:
    
    - `http://host:puerto`
        
    - `lb://service-name` (si usas Service Discovery como Eureka/Consul).
        
    - `https://...`
        

### `predicates`

- Son **condiciones** para que la ruta aplique.
    
- Ejemplos:
    
    - `Path=/users/**` → aplica si la URL empieza con `/users`.
        
    - `Host=*.miapp.com` → aplica si el host coincide.
        
    - `Method=GET,POST` → solo GET o POST.
        
- Puedes combinar varias en una ruta.
    

### `filters`

- Son **acciones intermedias** sobre el request/response.
    
- Ejemplos comunes:
    
    - `StripPrefix=1` → elimina el primer segmento de la URL antes de reenviar.  
        Ej: `/users/list` → `list`.
        
    - `RewritePath=/api/(?<segment>.*), /${segment}` → reescribe el path con regex.
        
    - `AddRequestHeader=X-Request-Red, Blue` → agrega un header.
        

---

# 🔹 2. Equivalente en **Java DSL**

Lo mismo anterior se puede expresar en código:

```java
@Configuration
public class GatewayConfig {

    @Bean
    public RouteLocator customRouteLocator(RouteLocatorBuilder builder) {
        return builder.routes()
            .route("my-service", r -> r
                .path("/users/**")                  // == Predicate Path
                .filters(f -> f.stripPrefix(1))     // == Filter StripPrefix=1
                .uri("http://localhost:8081"))      // == uri
            .build();
    }
}
```

---

## 📌 Relación YAML ↔ Java DSL

|Concepto|YAML|Java DSL|
|---|---|---|
|Identificador de ruta|`id: my-service`|`.route("my-service", ...)`|
|Destino|`uri: http://localhost:8081`|`.uri("http://localhost:8081")`|
|Predicate Path|`- Path=/users/**`|`.path("/users/**")`|
|Filter StripPrefix|`- StripPrefix=1`|`.filters(f -> f.stripPrefix(1))`|
|Header Match|`- Header=X-Auth-Token, .*`|`.header("X-Auth-Token", ".*")`|

---

# 🔹 3. Ejemplo con varias rutas (YAML vs Java)

### 📄 `application.yml`

```yaml
spring:
  cloud:
    gateway:
      routes:
        - id: user-service
          uri: http://localhost:8081
          predicates:
            - Path=/users/**
          filters:
            - StripPrefix=1

        - id: product-service
          uri: http://localhost:8082
          predicates:
            - Path=/products/**
          filters:
            - StripPrefix=1
            - AddRequestHeader=X-Request-Source, Gateway
```

### 📄 Java DSL

```java
@Bean
public RouteLocator routes(RouteLocatorBuilder builder) {
    return builder.routes()
        .route("user-service", r -> r
            .path("/users/**")
            .filters(f -> f.stripPrefix(1))
            .uri("http://localhost:8081"))
        .route("product-service", r -> r
            .path("/products/**")
            .filters(f -> f.stripPrefix(1)
                           .addRequestHeader("X-Request-Source", "Gateway"))
            .uri("http://localhost:8082"))
        .build();
}
```

---

# 🔹 4. ¿Cuándo usar YAML y cuándo Java?

- **YAML** → para lo básico: path → servicio, con filtros sencillos.  
    👉 fácil de leer, versionar, cambiar sin recompilar.
    
- **Java DSL** → para lógica condicional avanzada (headers dinámicos, tenants, DB-driven routes).
    

En la práctica:

- YAML ≈ **infraestructura declarativa**.
    
- Java ≈ **lógica de negocio del enrutamiento**.
    

