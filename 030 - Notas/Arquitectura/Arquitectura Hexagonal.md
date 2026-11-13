---
estado: semilla
tags:
- tipo/concepto
created: 2025-06-14
updated: 2026-04-06
---

Te presento una estructura completa de un proyecto de ejemplo, analizando cada capa y su propósito:

```
src/main/java/com/example/project/
├── domain/                           # Capa de Dominio
│   ├── model/                        # Modelos de dominio
│   │   ├── Customer.java            # Entidad de dominio con lógica de negocio
│   │   ├── Order.java
│   │   └── Product.java
│   │
│   ├── ports/                        # Puertos (interfaces)
│   │   ├── input/                    # Puertos de entrada
│   │   │   ├── CustomerActions.java  # Acciones que el dominio puede realizar
│   │   │   └── OrderActions.java
│   │   │
│   │   └── output/                   # Puertos de salida
│   │       ├── CustomerRepository.java
│   │       ├── OrderRepository.java
│   │       └── EventPublisher.java
│   │
│   ├── results/                      # Patrón Result
│   │   ├── Result.java
│   │   ├── Error.java
│   │   └── ErrorType.java
│   │
│   └── actions/                      # Implementaciones de puertos de entrada
│       ├── CustomerActionsImpl.java
│       └── OrderActionsImpl.java
│
├── application/                      # Capa de Aplicación
│   ├── ports/                        # Puertos de la aplicación
│   │   ├── input/                    # Casos de uso
│   │   │   ├── CreateCustomerUseCase.java
│   │   │   └── CreateOrderUseCase.java
│   │   │
│   │   └── output/                   # Servicios que la aplicación necesita
│   │       ├── EmailService.java
│   │       └── PaymentService.java
│   │
│   └── services/                     # Implementaciones de casos de uso
│       ├── CreateCustomerService.java
│       └── CreateOrderService.java
│
└── infrastructure/                   # Capa de Infraestructura
    ├── adapters/                     # Adaptadores
    │   ├── primary/                  # Adaptadores primarios (driving)
    │   │   ├── web/                  # Adaptadores web
    │   │   │   ├── controllers/
    │   │   │   │   ├── CustomerController.java
    │   │   │   │   └── OrderController.java
    │   │   │   │
    │   │   │   ├── dto/             # DTOs para la API
    │   │   │   │   ├── CustomerDTO.java
    │   │   │   │   └── OrderDTO.java
    │   │   │   │
    │   │   │   └── mappers/         # Mappers DTO ↔ Domain
    │   │   │       ├── CustomerMapper.java
    │   │   │       └── OrderMapper.java
    │   │   │
    │   │   └── messaging/           # Adaptadores de mensajería
    │   │       └── RabbitMQAdapter.java
    │   │
    │   └── secondary/               # Adaptadores secundarios (driven)
    │       ├── persistence/         # Persistencia
    │       │   ├── repositories/
    │       │   │   ├── JpaCustomerRepository.java
    │       │   │   └── JpaOrderRepository.java
    │       │   │
    │       │   └── entities/        # Entidades JPA
    │       │       ├── CustomerEntity.java
    │       │       └── OrderEntity.java
    │       │
    │       └── external/            # Servicios externos
    │           ├── EmailServiceImpl.java
    │           └── PaymentServiceImpl.java
    │
    ├── config/                      # Configuración
    │   ├── WebConfig.java
    │   ├── SecurityConfig.java
    │   └── RabbitMQConfig.java
    │
    └── exception/                   # Manejo de excepciones
        └── GlobalExceptionHandler.java
```

**Análisis por Capa:**

1. **Domain Layer:**
   - Contiene la lógica de negocio pura
   - Define interfaces (puertos)
   - Implementa el patrón Result
   - Es independiente de frameworks

2. **Application Layer:**
   - Orquesta operaciones
   - Define casos de uso
   - No conoce detalles de implementación
   - Usa interfaces del dominio

3. **Infrastructure Layer:**
   - Implementa adaptadores
   - Maneja detalles técnicos
   - Configura frameworks
   - Mapea entre capas

**Ejemplo de Flujo:**

```java
// 1. Dominio define la lógica
public class Customer {
    public Result<Customer> activate() {
        if (status == CustomerStatus.ACTIVE) {
            return Result.Failed(new Error("Already active", ErrorType.VALIDATION_ERROR));
        }
        return Result.Success(this);
    }
}

// 2. Application orquesta
@Service
public class ActivateCustomerService implements ActivateCustomerUseCase {
    private final CustomerRepository repository;
    private final EventPublisher eventPublisher;

    public Result<Customer> execute(Long id) {
        return repository.findById(id)
            .flatMap(customer -> customer.activate())
            .flatMap(activatedCustomer -> repository.save(activatedCustomer))
            .flatMap(savedCustomer -> 
                eventPublisher.publishCustomerActivated(savedCustomer)
                    .map(v -> savedCustomer));
    }
}

// 3. Infrastructure implementa
@RestController
public class CustomerController {
    private final ActivateCustomerUseCase activateCustomerUseCase;

    @PutMapping("/{id}/activate")
    public ResponseEntity<?> activateCustomer(@PathVariable Long id) {
        return activateCustomerUseCase.execute(id)
            .map(customer -> ResponseEntity.ok(CustomerDTO.fromDomain(customer)))
            .orElse(ResponseEntity.badRequest().build());
    }
}
```

**Puntos Clave:**

1. **Separación de Responsabilidades:**
   - Cada capa tiene un propósito claro
   - Las dependencias fluyen hacia adentro
   - El dominio es independiente

2. **Mantenibilidad:**
   - Estructura clara y organizada
   - Fácil de entender
   - Fácil de modificar

3. **Testabilidad:**
   - Fácil de mockear
   - Fácil de testear
   - Fácil de mantener

# Conclusiones Clave sobre Arquitectura Hexagonal

| Concepto | Conclusión | Detalles |
|----------|------------|-----------|
| **Implementación de Interfaces** | Dominio: Solo implementa sus puertos de entrada<br>Infrastructure: Solo implementa puertos de salida<br>Application: No implementa interfaces de dominio | - Input ports → Solo Domain<br>- Output ports → Solo Infrastructure<br>- Application es agnóstica |
| **Purismo vs Pragmatismo** | Ser pragmático | - Usar anotaciones JPA en dominio<br>- No separar entidades innecesariamente<br>- Mantener Result Pattern<br>- Evitar sobreingeniería |
| **Result Pattern** | Esencial | - Definido en dominio<br>- Errores tipados en dominio<br>- Mapeo HTTP en infrastructure<br>- Mejora legibilidad |
| **Dependencias** | Flujo hacia adentro | Domain ← Application ← Infrastructure |
| **Spring Boot** | Adaptación necesaria | - Más complejo que .NET<br>- Requiere enfoque pragmático<br>- Anotaciones en dominio aceptables |
| **Mapeo** | Solo en Infrastructure | - DTOs en adaptadores<br>- Dominio no conoce DTOs<br>- Mappers en infrastructure |
| **Lógica de Negocio** | Solo en Dominio | - Reglas de negocio en modelos<br>- Validaciones en dominio<br>- Acciones en dominio |
| **Caché** | Lógica en Application<br>Implementación en Infrastructure | - Cuándo cachear → Application<br>- Cómo cachear → Infrastructure |
| **Testing** | Facilitado por la estructura | - Dominio fácil de testear<br>- Application con mocks<br>- Infrastructure con tests de integración |