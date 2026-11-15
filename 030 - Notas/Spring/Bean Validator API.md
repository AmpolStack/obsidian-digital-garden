---
status: seed
tags:
  - stack/backend
  - type/concept
created: 2025-07-18
updated: 2026-04-06
---

Cuando una entidad viola alguna de las restricciones de Bean Validation (@NotNull, @Size, @Email, etc.), el framework no “modifica” el objeto ni lo guarda silenciosamente: registra cada fallo y te lo devuelve para que decidas qué hacer. Hay dos formas principales en que esto se materializa:

## 1. Validación manual vía `Validator`

Si tú mismo obtienes un `Validator` y llamas a:

```java
ValidatorFactory factory = Validation.buildDefaultValidatorFactory();
Validator validator = factory.getValidator();

MiEntidad e = new MiEntidad();
e.setName("Este nombre es demasiado largo… (más de 100 chars)");

// Validar:
Set<ConstraintViolation<MiEntidad>> violaciones = validator.validate(e);
```

- **`violaciones`** contendrá un objeto por cada restricción rota.
    
- Cada `ConstraintViolation` incluye:
    
    - el mensaje interpolado (p.ej. “el tamaño debe estar entre 0 y 100”),
        
    - la ruta al campo (`name`),
        
    - el valor inválido.
        
- **No se lanza ninguna excepción** en esta llamada; tú decides si tratas `violaciones.isEmpty()` como “ok” o no.
    

---

## 2. Integración automática en Spring / JPA

### a) En controladores con `@Valid`

```java
@PostMapping("/usuarios")
public ResponseEntity<?> crear(@Valid @RequestBody UsuarioDto dto,
                               BindingResult br) {
    if (br.hasErrors()) {
      // Aquí br.getFieldErrors() tiene todos los mensajes;
      // no se lanzó excepción, pero puedes devolver 400 con lista de errores.
    }
    // …
}
```

- Spring, al ver `@Valid`, valida el DTO antes de entrar al método.
    
- **No** lanza excepción automáticamente si tienes el `BindingResult` como parámetro: rellena esa lista de errores.
    
- Si **no** incluyes `BindingResult` o `Errors`, entonces Spring lanza una `MethodArgumentNotValidException`, que puedes capturar globalmente (`@ControllerAdvice`) y convertir en un 400 con tu propio cuerpo.
    

### b) En persistencia JPA/Hibernate

Si activas la validación en el ciclo de vida JPA (propiedad `javax.persistence.validation.mode=auto`):

```properties
spring.jpa.properties.javax.persistence.validation.mode=auto
```

Al hacer `entityManager.persist(entidad)` o `save()`, Hibernate:

1. Ejecuta internamente `validator.validate(entidad)`.
    
2. Si el `Set<ConstraintViolation>` **no está vacío**, lanza automáticamente una **`ConstraintViolationException`**.
    
3. Esto produce rollback de la transacción y tu código recibe esa excepción (saldrá como 500 si no la manejas).
    

---

### Resumen

- **Validación programática** (`validator.validate`) → **devuelve** un `Set<ConstraintViolation>`.
    
- **Spring MVC con BindingResult** → **rellena** la lista de errores en `BindingResult`, sin excepción.
    
- **Spring MVC sin BindingResult** → lanza `MethodArgumentNotValidException`.
    
- **JPA/Hibernate al persistir** → lanza `ConstraintViolationException` si hay errores.
    

En ninguno de los casos el objeto se “corrige” ni se guarda en BBDD: o recibes la lista de violaciones para procesarla tú, o el framework convierte ese mal estado en una excepción que interrumpe el flujo.

```java
/*
 * 1. Clase genérica Result<T> para encapsular éxito o fallo
 */
public class Result<T> {
    private final T value;
    private final boolean success;
    private final List<String> errors;

    private Result(T value, boolean success, List<String> errors) {
        this.value = value;
        this.success = success;
        this.errors = errors;
    }

    public static <T> Result<T> success(T value) {
        return new Result<>(value, true, Collections.emptyList());
    }

    public static <T> Result<T> failure(List<String> errors) {
        return new Result<>(null, false, errors);
    }

    public boolean isSuccess() {
        return success;
    }

    public T getValue() {
        return value;
    }

    public List<String> getErrors() {
        return errors;
    }
}

/*
 * 2. Entidad JPA User con validaciones y factory
 */
@Entity
@Table(name = "users")
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "El nombre es obligatorio")
    @Size(max = 100, message = "El nombre no puede exceder 100 caracteres")
    @Column(nullable = false, length = 100)
    private String name;

    @NotBlank(message = "El email es obligatorio")
    @Email(message = "Formato de email inválido")
    @Column(nullable = false, unique = true)
    private String email;

    @NotBlank(message = "El teléfono es obligatorio")
    @Pattern(regexp = "\\d{7,15}", message = "El teléfono debe tener entre 7 y 15 dígitos numéricos")
    @Column(nullable = false, length = 15)
    private String phone;

    // Constructor protegido para JPA
    protected User() { }

    private User(String name, String email, String phone) {
        this.name = name.trim();
        this.email = email.toLowerCase();
        this.phone = phone;
    }

    /**
     * Factory que valida la propia entidad y construye el usuario
     */
    public static Result<User> create(String name, String email, String phone) {
        // 1. Construir entidad temporal
        User temp = new User();
        temp.name = name;
        temp.email = email;
        temp.phone = phone;

        // 2. Validación de Bean Validation sobre la entidad
        ValidatorFactory vf = Validation.buildDefaultValidatorFactory();
        Validator validator = vf.getValidator();

        Set<ConstraintViolation<User>> violations = validator.validate(temp);
        if (!violations.isEmpty()) {
            List<String> errors = violations.stream()
                .map(ConstraintViolation::getMessage)
                .toList();
            return Result.failure(errors);
        }

        // 3. Construir instancia final con trimming/normalización
        User user = new User(name, email, phone);
        return Result.success(user);
    }

    // Getters
    public Long getId() { return id; }
    public String getName() { return name; }
    public String getEmail() { return email; }
    public String getPhone() { return phone; }
}

/*
 * 3. Repositorio JPA
 */
public interface UserRepository extends JpaRepository<User, Long> {
    boolean existsByEmail(String email);
}

/*
 * 4. Servicio de aplicación que usa el factory y Result
 */
@Service
public class UserService {
    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public Result<User> register(String name, String email, String phone) {
        // 1. Crear instancia mediante factory
        Result<User> result = User.create(name, email, phone);
        if (!result.isSuccess()) {
            return result;
        }

        User user = result.getValue();

        // 2. Validación extra de dominio (unicidad de email)
        if (userRepository.existsByEmail(user.getEmail())) {
            return Result.failure(List.of("Ya existe un usuario con ese email"));
        }

        // 3. Persistir
        User saved = userRepository.save(user);
        return Result.success(saved);
    }
}

/*
 * 5. Controlador REST
 */
@RestController
@RequestMapping("/api/users")
public class UserController {
    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping
    public ResponseEntity<?> createUser(@RequestBody Map<String, String> body) {
        String name = body.get("name");
        String email = body.get("email");
        String phone = body.get("phone");

        Result<User> result = userService.register(name, email, phone);
        if (result.isSuccess()) {
            return ResponseEntity.status(HttpStatus.CREATED).body(result.getValue());
        } else {
            return ResponseEntity.badRequest().body(Map.of("errors", result.getErrors()));
        }
    }
}
```
