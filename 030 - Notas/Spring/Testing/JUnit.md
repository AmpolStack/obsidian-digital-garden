---
status: seed
tags:
  - stack/backend
  - type/concept
created: 2025-07-22
updated: 2026-04-06
---

## 1. Dependencia

```xml
<dependency>
  <groupId>org.junit.jupiter</groupId>
  <artifactId>junit-jupiter</artifactId>
  <version>5.10.0</version>
  <scope>test</scope>
</dependency>
```

---

## 2. Estructura básica

```java
import org.junit.jupiter.api.*;

class CalculadoraTest {

  @Test
  void sumar_dosNumeros_retornaSuma() {
    // Arrange
    Calculadora calc = new Calculadora();
    // Act
    int res = calc.sumar(2, 3);
    // Assert
    Assertions.assertEquals(5, res);
  }
}
```

---

## 3. Ciclo de vida

```java
@TestInstance(TestInstance.Lifecycle.PER_CLASS)
class CicloTest {

  @BeforeAll    static void beforeAll()   { /* 1× antes de TODO */ }
  @BeforeEach   void beforeEach()         { /* antes de CADA test */ }
  @AfterEach    void afterEach()          { /* después de CADA test */ }
  @AfterAll     static void afterAll()    { /* 1× al final */ }
}
```

---

## 4. Aserciones (“Assertions”)

- **Igualdad**: `assertEquals(expected, actual)`
    
- **Booleanas**: `assertTrue(cond)`, `assertFalse(cond)`
    
- **Nulidad**: `assertNull(obj)`, `assertNotNull(obj)`
    
- **Excepciones**:
    
    ```java
    assertThrows(IllegalArgumentException.class, () -> sut.dividir(5,0));
    ```
    
- **Timeout**:
    
    ```java
    assertTimeout(Duration.ofMillis(100), () -> sut.procesoLargo());
    ```
    
- **Agrupadas**:
    
    ```java
    assertAll("persona",
      () -> assertEquals("Ana", p.getNombre()),
      () -> assertEquals(30,    p.getEdad())
    );
    ```
    

---

## 5. Tests parametrizados

```java
import org.junit.jupiter.params.*;
import org.junit.jupiter.params.provider.*;

class ParamTest {

  @ParameterizedTest
  @CsvSource({ "1,2,3", "5,5,10", "-1,1,0" })
  void sumar_variosCasos(int a, int b, int exp) {
    Assertions.assertEquals(exp, new Calculadora().sumar(a,b));
  }

  @ValueSource(strings = { "radar", "level", "rotor" })
  @ParameterizedTest
  void esPalindromo(String s) {
    Assertions.assertTrue(Util.esPalindromo(s));
  }
}
```

---

## 6. Pruebas repetidas

```java
import org.junit.jupiter.api.RepeatedTest;

class RepeatedTestExample {

  @RepeatedTest(5)
  void cincoVeces() {
    // se ejecuta 5 veces
  }

  @RepeatedTest(value = 3, name = "{displayName} - rep#{currentRepetition}")
  void customName(RepetitionInfo info) {
    System.out.println("Repetición: " + info.getCurrentRepetition());
  }
}
```

---

## 7. Tests anidados

```java
import org.junit.jupiter.api.Nested;

class CalculadoraTest {

  @Nested
  class SumaTests {
    @Test void positivos() { /* ... */ }
    @Test void negativos() { /* ... */ }
  }

  @Nested
  class RestaTests {
    @Test void basico() { /* ... */ }
  }
}
```

---

## 8. Condicionales de ejecución

- **Por sistema operativo**:
    
    ```java
    @EnabledOnOs(OS.WINDOWS)
    @DisabledOnOs(OS.LINUX)
    ```
    
- **Por JRE**:
    
    ```java
    @EnabledOnJre(JRE.JAVA_17)
    ```
    
- **Por variable de entorno o propiedad**:
    
    ```java
    @EnabledIfEnvironmentVariable(named="ENV", matches="test")
    ```
    

---

## 9. Tests dinámicos

```java
import org.junit.jupiter.api.DynamicTest;
import static org.junit.jupiter.api.DynamicTest.*;

@TestFactory
Collection<DynamicTest> dynamicTests() {
  return List.of(
    dynamicTest("1+1=2",    () -> assertEquals(2, 1+1)),
    dynamicTest("2*3=6",    () -> assertEquals(6, 2*3))
  );
}
```

---

## 10. Suites de prueba

```java
import org.junit.platform.suite.api.*;

@Suite
@SelectClasses({ CalculadoraTest.class, OtroTest.class })
@IncludeTags("fast")
class AllTestsSuite { }
```

---

## 11. Inyección de información

JUnit permite inyectar en tus tests:

```java
@Test
void testInfoAndReport(TestInfo info, TestReporter reporter) {
  reporter.publishEntry("Test", info.getDisplayName());
}
```

---

## 12. Desactivar tests

```java
@Disabled("Pendiente de implementación")
@Test
void futuroTest() { /* no se ejecuta */ }
```

---

### Buenas prácticas rápidas

- Nombres descriptivos: `metodo_condicion_resultado()`.
    
- Un único escenario por método de test.
    
- Tests deterministas y rápidos (< 50 ms).
    
- Cobertura sobre lógica crítica, no trivialidades.
    

Con esto abarcas la mayoría de features de JUnit 5. ¡A escribir tests!