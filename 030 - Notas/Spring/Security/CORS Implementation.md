---
status: seed
tags:
  - stack/backend
  - type/concept
created: 2025-04-30
updated: 2026-04-06
---

En Spring Boot puedes implementar **CORS (Cross-Origin Resource Sharing)** de varias formas, dependiendo del nivel de control que necesites:

---

## ✅ Opción 1: Globalmente (para toda la aplicación)

Usa un `WebMvcConfigurer` para registrar los orígenes permitidos globalmente:

```java
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class CorsConfig {
    
    @Bean
    public WebMvcConfigurer corsConfigurer() {
        return new WebMvcConfigurer() {
            @Override
            public void addCorsMappings(CorsRegistry registry) {
                registry.addMapping("/**") // aplica a todas las rutas
                        .allowedOrigins("http://localhost:4200") // tu frontend
                        .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                        .allowedHeaders("*")
                        .allowCredentials(true); // si usas cookies o autenticación
            }
        };
    }
}
```

---

## ✅ Opción 2: A nivel de controlador o método

Puedes usar la anotación `@CrossOrigin`:

```java
@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:4200") // puedes poner varios orígenes
public class MyController {

    @GetMapping("/data")
    public ResponseEntity<String> getData() {
        return ResponseEntity.ok("Hola desde el backend");
    }
}
```

O directamente sobre un método:

```java
@CrossOrigin(origins = "http://localhost:4200")
@GetMapping("/data")
public String getData() { ... }
```

---

## ✅ Opción 3: Desde `SecurityFilterChain` (si usas Spring Security)

Si tienes seguridad personalizada, **debes habilitar CORS desde la configuración de seguridad también**:

```java
@Bean
public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
    return http
            .cors(Customizer.withDefaults()) // <-- habilita CORS
            .csrf(AbstractHttpConfigurer::disable)
            .authorizeHttpRequests(auth -> auth.anyRequest().permitAll())
            .build();
}
```

Y debes tener **un `CorsConfigurationSource`** definido como `@Bean`:

```java
@Bean
public CorsConfigurationSource corsConfigurationSource() {
    CorsConfiguration config = new CorsConfiguration();
    config.setAllowedOrigins(List.of("http://localhost:4200"));
    config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
    config.setAllowedHeaders(List.of("*"));
    config.setAllowCredentials(true);

    UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
    source.registerCorsConfiguration("/**", config);
    return source;
}
```

---

## 🧪 Prueba rápida

Asegúrate de que tu frontend esté enviando una solicitud `OPTIONS` previa (preflight) si se requiere, y revisa las cabeceras como:

- `Access-Control-Allow-Origin`
    
- `Access-Control-Allow-Methods`
    
- `Access-Control-Allow-Headers`
    

---

¿Quieres que lo integre con una API de ejemplo con autenticación JWT o simplemente para endpoints públicos?