---
estado: semilla
tags:
- stack/backend
- tipo/concepto
created: 2025-07-24
updated: 2026-04-06
---

El **fail‑fast** es un principio de diseño que busca detectar y reportar errores **lo antes posible**, preferentemente durante el arranque o la fase de inicialización de un sistema, antes de que éste empiece a procesar peticiones reales. De este modo, evitas que una aplicación entre en un estado “engañosamente funcional” pero con mala configuración o dependencias rotas, lo cual podría causar fallos más graves en tiempo de ejecución o, peor aún, corrupción de datos en producción.

---

## 1. ¿Por qué fail‑fast?

- **Visibilidad temprana**  
    Un error de configuración falla inmediatamente, en lugar de aparecer semanas después en producción, cuando ya hay usuarios afectados.
    
- **Reducción de costes**  
    Corregir un bug detectado en arranque es mucho más barato (no afecta SLA, no necesitas análisis forense ni rollback) que detectarlo en runtime.
    
- **Confianza**  
    Garantizas que, si tu servicio está “UP”, realmente está listo para servir. No hay escenarios intermedios de “ups, esto solo funciona unas veces…”.
    

---

## 2. ¿Dónde aplicar fail‑fast?

1. **Binding de configuración**
    
    - Mapear propiedades externas (`application.yml`, variables de entorno, config server) a beans tipados con `@ConfigurationProperties`.
        
    - Añadir `@Validated` (JSR‑303) y constraints (`@NotNull`, `@Min`, etc.) obliga a que el contexto de Spring no termine de arrancar si falta o invalida alguna propiedad.
        
2. **Conexión a dependencias externas**
    
    - En el arranque, comprueba la conectividad mínima a bases de datos, colas de mensajes, servicios externos (por ejemplo, haciendo un `SELECT 1`, o un “ping” a la API).
        
    - Si la base de datos tarda demasiado o devuelve error, abortas el arranque en vez de arrancar y luego descubrir la caída en mitad de la operación.
        
3. **Inicialización de caches y recursos críticos**
    
    - Carga anticipada de ficheros de datos, plantillas, keystores, certificados, etc.
        
    - Si faltan o están corruptos, mejor “shutdown” inmediato que NPEs o fallos crípticos luego.
        
4. **Validaciones cross‑field o de negocio**
    
    - Reglas complejas (ej.: “la longitud del IV debe ser menor que la de la clave secreta”) se comprueban justo tras el binding o en un `ApplicationRunner`.
        
    - Si no se cumplen, lanzas excepción y detienes la aplicación.
        

---

## 3. ¿Cómo implementarlo en Spring Boot?

1. **Dependencia de validación**
    
    ```xml
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-validation</artifactId>
    </dependency>
    ```
    
2. **Bean con ConstructorBinding + Validated**
    
    ```java
    @ConstructorBinding
    @ConfigurationProperties("encrypt")
    @Validated
    public class EncryptConfig {
      @NotNull private final Instance instance;
      // …
    }
    ```
    
3. **Comprobaciones de integridad de dependencias**
    
    ```java
    @Component
    public class StartupChecker implements ApplicationRunner {
      private final DataSource ds;
      public void run(ApplicationArguments args) {
        try (Connection c = ds.getConnection()) {
          // opcional: SELECT 1
        } catch (SQLException e) {
          throw new IllegalStateException("DB inaccesible, abortando.", e);
        }
        // más cheques…
      }
    }
    ```
    
4. **Propagar errores y detener**
    
    - Spring por defecto aborta el arranque si hay una `BindException` o una excepción no capturada en `ApplicationRunner`.
        
    - No trates de “atrapar y loggear” estos errores silenciándolos; déjalos subir, que el proceso muera.
        

---

## 4. Ventajas y posibles “trampas”

|Ventajas|Trampas / Consideraciones|
|---|---|
|Detectas problemas ANTES de atender tráfico.|El arranque tarda un poco más (pings, validaciones).|
|Documentas claramente requisitos mínimos.|Hay que mantener actualizadas las comprobaciones.|
|Evitas estados inconsistentes.|Si abusas, puedes detenerte por errores menores (los defaults ayudan).|

Para mitigar el tiempo extra en arranque, agrupa las comprobaciones críticas y dale timeout razonable a cada ping. Para no “fallar por un pelo”, define valores por defecto sensatos o haz algunos checks opcionales (log‑warning en vez de abortar).

---

## 5. Resumen

1. **Fail‑fast = fallar temprano**
    
2. **Áreas claves**: configuración (binding+validación), dependencias externas, recursos críticos, reglas de negocio.
    
3. **Spring Boot lo soporta nativamente** con `@Validated`, `ApplicationRunner`, y el starter de validación.
    
4. **Objetivo**: confianza en que “si está UP, está completamente listo”.
    

Con estas prácticas tendrás un arranque robusto, errores claros y bien documentados, y evitarás sorpresas desagradables en producción.