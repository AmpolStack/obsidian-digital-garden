---
estado: semilla
tags:
- stack/backend
- tipo/concepto
created: 2025-08-24
updated: 2026-04-06
---

# Implementación para **Gateway (reactivo)** — `ReactiveJwtService` + filtro que añade headers

Perfecto — aquí tienes **todo listo** para pegar en tu gateway Spring Cloud (reactive). Incluye:

- `ReactiveJwtService` (interfaz).
    
- `ReactiveJwtServiceImpl` (implementación que usa `ReactiveJwtDecoder` y `JwtGrantedAuthoritiesConverter`).
    
- `JwtDecoderConfig` (bean que crea el `ReactiveJwtDecoder` a partir de la secret HMAC en **env var**).
    
- `JwtClaimsToHeadersFilter` (GlobalFilter) que:
    
    - elimina headers peligrosos del cliente,
        
    - decodifica/valida el JWT con el servicio,
        
    - inserta los headers `X-User-Id`, `X-Username`, `X-Roles`,
        
    - pone la `Authentication` en el contexto reactivo para downstream.
        

Copia y pega los ficheros tal cual (ajusta nombres de claims si tu token usa otros).

---

## 1) `ReactiveJwtService.java`

```java
package com.example.gateway.security;

import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.jwt.Jwt;
import reactor.core.publisher.Mono;

import java.util.Map;

public interface ReactiveJwtService {
    /**
     * Decodifica y valida el token; retorna Mono.error(...) si no es válido.
     */
    Mono<Jwt> decode(String token);

    /**
     * Convierte Jwt validado a Authentication (con authorities).
     */
    Mono<Authentication> toAuthentication(Jwt jwt);

    /**
     * Construye un map con los headers que el gateway debe propagar downstream.
     */
    Mono<Map<String, String>> toHeaders(Jwt jwt);
}
```

---

## 2) `ReactiveJwtServiceImpl.java`

```java
package com.example.gateway.security;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtGrantedAuthoritiesConverter;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.security.oauth2.jwt.ReactiveJwtDecoder;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Mono;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Collection;

@Service
public class ReactiveJwtServiceImpl implements ReactiveJwtService {

    private final ReactiveJwtDecoder jwtDecoder;
    private final JwtGrantedAuthoritiesConverter authoritiesConverter;

    public ReactiveJwtServiceImpl(ReactiveJwtDecoder jwtDecoder) {
        this.jwtDecoder = jwtDecoder;
        this.authoritiesConverter = new JwtGrantedAuthoritiesConverter();
        // Ajusta si tus roles están en otro claim (por defecto JwtGrantedAuthoritiesConverter usa "scope")
        this.authoritiesConverter.setAuthoritiesClaimName("roles");
        this.authoritiesConverter.setAuthorityPrefix("ROLE_");
    }

    @Override
    public Mono<Jwt> decode(String token) {
        if (token == null) return Mono.error(new IllegalArgumentException("Authorization header vacío"));
        if (token.startsWith("Bearer ")) token = token.substring(7);
        return jwtDecoder.decode(token);
    }

    @Override
    public Mono<Authentication> toAuthentication(Jwt jwt) {
        Collection<GrantedAuthority> auths = authoritiesConverter.convert(jwt);
        return Mono.just(new JwtAuthenticationToken(jwt, auths));
    }

    @Override
    public Mono<Map<String, String>> toHeaders(Jwt jwt) {
        Map<String, String> m = new HashMap<>();
        if (jwt.getSubject() != null) m.put("X-User-Id", jwt.getSubject());

        // Ajusta claim name si tu token usa otro (p.ej. "preferred_username" o "username")
        String username = jwt.getClaimAsString("preferred_username");
        if (username == null) username = jwt.getClaimAsString("username");
        if (username != null) m.put("X-Username", username);

        if (jwt.containsClaim("roles")) {
            List<String> roles = jwt.getClaimAsStringList("roles");
            if (roles != null && !roles.isEmpty()) m.put("X-Roles", String.join(",", roles));
        }

        // añade aquí más headers mínimos si los necesitas (evita claims sensibles)
        return Mono.just(m);
    }
}
```

---

## 3) `JwtDecoderConfig.java` — bean para `ReactiveJwtDecoder` (HS256)

```java
package com.example.gateway.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.oauth2.jwt.ReactiveJwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusReactiveJwtDecoder;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.util.Base64;

@Configuration
public class JwtDecoderConfig {

    /**
     * Lee la secret desde la env var GATEWAY_HMAC_SECRET_BASE64 (recomendada, base64).
     * Si no está, intenta GATEWAY_HMAC_SECRET (texto plano).
     */
    @Bean
    public ReactiveJwtDecoder reactiveJwtDecoder() {
        String base64Secret = System.getenv("GATEWAY_HMAC_SECRET_BASE64");
        byte[] secretBytes;
        if (base64Secret != null && !base64Secret.isBlank()) {
            secretBytes = Base64.getDecoder().decode(base64Secret);
        } else {
            String plain = System.getenv("GATEWAY_HMAC_SECRET");
            if (plain == null || plain.isBlank())
                throw new IllegalStateException("GATEWAY_HMAC_SECRET_BASE64 o GATEWAY_HMAC_SECRET no definida");
            secretBytes = plain.getBytes(StandardCharsets.UTF_8);
        }

        SecretKey key = new SecretKeySpec(secretBytes, "HmacSHA256");
        return NimbusReactiveJwtDecoder.withSecretKey(key).build();
    }
}
```

> **Nota operativa:** en producción usa Vault o secret manager para inyectar la secret; evita variables en claro.

---

## 4) `JwtClaimsToHeadersFilter.java` — GlobalFilter que usa el servicio

```java
package com.example.gateway.security;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpStatus;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.ReactiveSecurityContextHolder;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.util.List;
import java.util.Map;

@Component
@Order(0)
public class JwtClaimsToHeadersFilter implements GlobalFilter {

    private static final List<String> FORBIDDEN = List.of("X-User-Id", "X-Roles", "X-Username");

    private final ReactiveJwtService jwtService;

    @Autowired
    public JwtClaimsToHeadersFilter(ReactiveJwtService jwtService) {
        this.jwtService = jwtService;
    }

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        // 1) elimina headers que el cliente pudiera haber enviado
        ServerHttpRequest cleanedReq = exchange.getRequest().mutate()
                .headers(h -> FORBIDDEN.forEach(h::remove))
                .build();
        ServerWebExchange cleanedExchange = exchange.mutate().request(cleanedReq).build();

        String authHeader = cleanedExchange.getRequest().getHeaders().getFirst("Authorization");
        if (authHeader == null || authHeader.isBlank()) {
            // Sin token -> continuar (o bloquear según tu política). Aquí permitimos pasar.
            return chain.filter(cleanedExchange);
        }

        return jwtService.decode(authHeader)
            .flatMap(jwt -> jwtService.toAuthentication(jwt)
                .flatMap(authentication -> jwtService.toHeaders(jwt)
                    .flatMap(headersMap -> {
                        // agrega headers al request para downstream
                        ServerHttpRequest mutated = cleanedExchange.getRequest().mutate()
                            .headers(h -> {
                                headersMap.forEach((k, v) -> {
                                    if (v != null && !v.isBlank()) h.add(k, v);
                                });
                            })
                            .build();
                        ServerWebExchange withHeaders = cleanedExchange.mutate().request(mutated).build();

                        // Propaga la Authentication en el contexto reactivo para downstream
                        return chain.filter(withHeaders)
                                    .contextWrite(ReactiveSecurityContextHolder.withAuthentication(authentication));
                    })
                )
            )
            .onErrorResume(ex -> {
                // token inválido -> 401
                exchange.getResponse().setStatusCode(HttpStatus.UNAUTHORIZED);
                return exchange.getResponse().setComplete();
            });
    }
}
```

---

## Puntos finales y recomendaciones

- Ajusta **nombres de claims** en `ReactiveJwtServiceImpl` si tu token usa otros (`sub`, `preferred_username`, `username`, `roles`, `scope`, etc.).
    
- Protege la secret con Vault / Secret Manager y monta como `GATEWAY_HMAC_SECRET_BASE64` (base64 de 32 bytes ideal).
    
- Evita exponer claims sensibles como headers. Pasa solo lo imprescindible (`sub`, `username`, `roles`).
    
- Asegura que **solo** el gateway tenga acceso a los microservicios (VPC/firewalls / mTLS).
    
- Si quieres, te doy también el snippet de `application.yml` mínimo y el `pom.xml` con las dependencias necesarias (Spring Cloud Gateway + Spring Security).
    

¿Quieres que te genere además el `pom.xml` y el `application.yml` mínimo para que puedas arrancar ya el proyecto?