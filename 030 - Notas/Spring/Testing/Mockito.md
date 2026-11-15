---
status: seed
tags:
  - stack/backend
  - type/concept
created: 2025-07-22
updated: 2026-04-06
---

## 1. Dependencia y configuración

### Maven

```xml
<dependency>
  <groupId>org.mockito</groupId>
  <artifactId>mockito-core</artifactId>
  <version>4.11.0</version>
  <scope>test</scope>
</dependency>
<!-- Para poder mockear clases finales, métodos estáticos, etc.: -->
<dependency>
  <groupId>org.mockito</groupId>
  <artifactId>mockito-inline</artifactId>
  <version>4.11.0</version>
  <scope>test</scope>
</dependency>
```

### Gradle

```groovy
testImplementation "org.mockito:mockito-core:4.11.0"
testImplementation "org.mockito:mockito-inline:4.11.0"
```

### Integración JUnit 5

Activa la extensión para inicializar mocks automáticamente:

```java
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class MiServicioTest { … }
```

> Al agregar la extensión de  `Mockito` las instancias de servicios se van a crear una por cada test, por lo que no guardará un historial de interacciones entre tests 

---

## 2. Crear mocks y spies

- **`mock(Class<T>)`**: objeto completamente “falso” cuya lógica debes stubear.
    
- **`spy(T real)`**: “partial mock” que llama al código real salvo donde stubees.
    

```java
Repositorio repoMock = mock(Repositorio.class);
MiServicio servicioSpy = spy(new MiServicio(repoMock));
```

---

## 3. Stubbing: definir comportamientos

### 3.1 `when(...).thenReturn(...)`

```java
when(repoMock.obtenerSaludo()).thenReturn("¡Hola!");
```

### 3.2 `when(...).thenThrow(...)`

```java
when(repoMock.cargarDatos()).thenThrow(new IOException("fail"));
```

### 3.3 `doReturn/Throw/Answer(...)`

Útil para métodos `void` o spies:

```java
doReturn(42).when(spy).metodoPrivado();
doThrow(new RuntimeException()).when(spy).metodoVoid();
```

### 3.4 `thenAnswer()`

Para lógica dinámica:

```java
when(repoMock.procesar(anyString()))
    .thenAnswer(inv -> {
      String arg = inv.getArgument(0);
      return "OK:" + arg.toUpperCase();
    });
```

---

## 4. Verificación de interacciones

### 4.1 `verify(mock)`

Comprueba que haya al menos una llamada:

```java
verify(repoMock).save(any());
```

### 4.2 Modos de verificación

|Modo|Descripción|
|---|---|
|`times(n)`|exactamente n invocaciones|
|`never()`|ninguna invocación|
|`atLeast(n)`|al menos n|
|`atMost(n)`|como mucho n|
|`atLeastOnce()`|al menos una vez|

```java
verify(repoMock, times(2)).save(item);
verify(repoMock, never()).delete(any());
```

### 4.3 `verifyNoMoreInteractions(...)`

Asegura que no hubo llamadas adicionales:

```java
verify(repoMock).save(item);
verifyNoMoreInteractions(repoMock);
```

---

## 5. ArgumentCaptor: capturar argumentos

```java
ArgumentCaptor<User> captor = ArgumentCaptor.forClass(User.class);

verify(repoMock).save(captor.capture());

User saved = captor.getValue();
assertEquals("juan", saved.getName());
```

Para múltiples invocaciones:

```java
verify(repoMock, times(2)).save(captor.capture());
List<User> todos = captor.getAllValues();
```

---

## 6. Spies vs Mocks

- **Mock**: TODO es falso; sin lógica real.
    
- **Spy**: se invoca lógica real por defecto, salvo lo que stubees con `doReturn(...)`.
    

```java
List<String> listaSpy = spy(new ArrayList<>());
doReturn(100).when(listaSpy).size();        // override
listaSpy.add("x");                          // usa add real
assertEquals(100, listaSpy.size());         // stubeado
```

---

## 7. Inyección automática: `@Mock`, `@Spy`, `@InjectMocks`

```java
@ExtendWith(MockitoExtension.class)
class ServicioTest {

  @Mock
  Repositorio repo;

  @Spy
  Validador validador;

  @InjectMocks
  MiServicio servicio;   // construye y pasa repo + validador

  @Test void prueba() { … }
}
```

Mockito inscribe en el orden:

1. **Constructor** (coincidencia de tipos).
    
2. **Setters** (`setXxx(...)`).
    
3. **Asignación directa** de campos (inclusive `private`).
    

---

## 8. Orden de invocaciones: `InOrder`

```java
InOrder ord = inOrder(repo, otroMock);

servicio.proceso();

ord.verify(repo).paso1();
ord.verify(otroMock).paso2();
ord.verify(repo).paso3();
```

---

## 9. Verificar sin interacciones

```java
verifyNoInteractions(repo, otroMock);
```

Equivalente a `verifyNoMoreInteractions` pero para mocks nunca usados.

---

## 10. Tests de excepciones y tiempo

Mockito permite stubbing de tiempo de respuesta:

```java
when(repoMock.lento()).thenAnswer(inv ->
    { Thread.sleep(200); return data; });

assertTimeout(Duration.ofMillis(100),
    () -> servicio.llamaRepo());
```

Pero el control de **time-outs** lo maneja JUnit (`assertTimeout`) o bien el framework de test.

---

## 11. Mocking de métodos estáticos / finales

Con **mockito-inline** (o Mockito 5+), puedes:

```java
try (MockedStatic<Utilidades> util = mockStatic(Utilidades.class)) {
  util.when(() -> Utilidades.estatico("x")).thenReturn("Y");
  assertEquals("Y", Utilidades.estatico("x"));
}
```

También mockea clases `final`, métodos `final` y `private` (para `spy`) sin configuración extra.

---

## 12. Reseteo de mocks

```java
reset(repoMock);
```

El mock pierde stubbing e historial de invocaciones. Útil en setups muy dinámicos.

---

## 13. Deep stubs

Para mocks de objetos anidados:

```java
Repositorio repo = mock(Repositorio.class, RETURNS_DEEP_STUBS);
when(repo.getA().getB().hacer()).thenReturn("X");
```

**OJO**: rompe el principio de test aislado; úsalo con cuidado.

---

## 14. Sesiones y rigor: `MockitoSession`

JUnit 4 + Mockito permiten sesiones más estrictas:

```java
MockitoSession session = Mockito.mockitoSession()
    .initMocks(this)
    .strictness(Strictness.STRICT_STUBS)
    .startMocking();

// ... tests …

session.finishMocking();
```

- **STRICT_STUBS** alerta sobre stubbings no usados, llamadas inesperadas, etc.
    

En JUnit 5 es más común usar la extensión y anotaciones.

---

## 15. Buenas prácticas

1. **Nombrado**: `metodoUnderTest_condicion_resultado()`.
    
2. **Un solo “Act”** en cada test, salvo tests compuestos con `assertAll`.
    
3. **No mezclar** stubbing en `@Before…` con stubbing muy específico de un test.
    
4. **Evitar deep stubs**; mejor refactorizar para inyectar mocks intermedios.
    
5. **Verificar sólo lo necesario**; abusar de `verifyNoMoreInteractions` puede hacer tests frágiles.
    
6. **Limitar spy**: suelen encubrir errores de diseño. Prefiere tests sobre la interfaz pública.
    

---

Con estos puntos cubres prácticamente todo el poder de Mockito: desde mocks básicos y verificación, hasta técnicas avanzadas como mocking de estáticos, sesiones estrictas y deep stubs. ¡A escribir tests robustos y mantenibles!