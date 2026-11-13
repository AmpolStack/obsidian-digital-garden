---
estado: semilla
tags:
- stack/backend
- tipo/concepto
created: 2026-08-14
updated: 2026-08-14
---

# Beans

Los *beans* son **objetos gestionados por el contenedor de Spring**. El contenedor crea, configura y destruye estas instancias, y resuelve sus dependencias automáticamente.

## Formas de declarar
- Anotaciones: `@Component`, `@Service`, `@Repository`, `@Controller`.
- Métodos de configuración: `@Bean` dentro de clases `@Configuration`.

```java
@Configuration
public class AppConfig {
  @Bean
  public PasswordEncoder passwordEncoder() {
    return new BCryptPasswordEncoder();
  }
}
```

## Inyección de dependencias
- Por constructor (recomendado).
- Por setter o campo (`@Autowired`).

## Ciclo de vida
- `@PostConstruct`, `@PreDestroy`, `InitializingBean`, `DisposableBean`.

> En [[Angular]], el concepto análogo son los [[Services]] y `[[Injectable & Inject]]`, que también se registran en un contenedor de DI.
