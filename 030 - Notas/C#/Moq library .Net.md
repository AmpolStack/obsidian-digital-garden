---
estado: seed
tags:
  - stack/backend
  - type/concept
created: 2025-04-25
updated: 2026-04-06
---

En **Moq**, la distinción principal entre `Setup` y `SetupGet` (y su contraparte `SetupSet`) es puramente de legibilidad y de “especialización” para propiedades, pero bajo el motor ambos acaban haciendo más o menos lo mismo. A continuación te desgloso las formas más comunes de configurar y verificar un mock en Moq, con ejemplos para que veas cuándo usar cada método.

---

## 1. `Setup`

Se usa para **métodos** o **cualquier invocación** (incluyendo getters y setters de propiedades, aunque no es lo más idiomático).

```csharp
var repoMock = new Mock<IOrderRepository>();

// Configuras el método GetOrderAmount(int) para que devuelva 100 cuando reciba 42
repoMock
  .Setup(r => r.GetOrderAmount(42))
  .Returns(100m);
```

- **Expresión**: recibe un lambda que representa la llamada (método o incluso propiedad).
- **Returns**: establece el valor de retorno.
- **Throws**: acepta una excepción que quieres que lance.
- **Callback**: te permite ejecutar código adicional cuando se invoque.

```csharp
repoMock
  .Setup(r => r.GetOrderAmount(It.IsAny<int>()))
  .Callback<int>(id => Console.WriteLine($"Pidieron {id}"))
  .Returns(50m);
```

---

## 2. `SetupGet`

Especialmente enfocado en el **getter** de una propiedad. Sintácticamente más claro:

```csharp
var optionsMock = new Mock<IOptions<ResourceFiles>>();

// Configura solo el getter .Value para que devuelva un objeto con Path == null
optionsMock
  .SetupGet(o => o.Value)
  .Returns(new ResourceFiles { Path = null });
```

- **Ventaja**: deja claro que sólo estás “mockeando” la parte de lectura de esa propiedad.
- **Internamente** Moq traduce eso a un `Setup(o => o.Value)` apuntado al getter, pero es más expresivo.

---

## 3. `SetupSet`

Análogo a `SetupGet`, pero para el **setter** de una propiedad:

```csharp
var settingsMock = new Mock<ISettings>();
settingsMock
  .SetupSet(s => s.Timeout = 30)
  .Verifiable();
```

- Útil para verificar que tu código efectivamente haya asignado el valor esperado a `Timeout`.

---

## 4. `Returns` vs. `ReturnsAsync`

- **`Returns(...)`**: para métodos o getters síncronos.
- **`ReturnsAsync(...)`**: para `Task<T>` o `ValueTask<T>`, devuelve una tarea completada.

```csharp
serviceMock
  .Setup(s => s.GetDataAsync())
  .ReturnsAsync(new Data { Id = 1 });
```

---

## 5. `Throws` / `ThrowsAsync`

Para simular excepciones:

```csharp
repoMock
  .Setup(r => r.DeleteOrder(-1))
  .Throws<ArgumentException>();

serviceMock
  .Setup(s => s.SaveAsync(null!))
  .ThrowsAsync(new ArgumentNullException());
```

---

## 6. `SetupSequence`

Cuando quieres que sucesivas llamadas devuelvan distintos resultados (o lancen):

```csharp
var seqMock = new Mock<ISequenceProvider>();
seqMock.SetupSequence(s => s.Next())
       .Returns(1)
       .Returns(2)
       .Throws(new InvalidOperationException());

Assert.Equal(1, seqMock.Object.Next());
Assert.Equal(2, seqMock.Object.Next());
Assert.Throws<InvalidOperationException>(() => seqMock.Object.Next());
```

---

## 7. Verificación con `Verify` / `VerifyGet` / `VerifySet`

Después de ejecutar tu código bajo prueba, puedes **verificar** que un método o propiedad fue invocado:

```csharp
// Verificar que GetOrderAmount fue llamado exactamente una vez con 42
repoMock.Verify(r => r.GetOrderAmount(42), Times.Once);

// Verificar que leyeron la propiedad Value
optionsMock.VerifyGet(o => o.Value, Times.AtLeastOnce);

// Verificar que asignaron Timeout = 30
settingsMock.VerifySet(s => s.Timeout = 30, Times.Once);
```

---

## 8. `SetupAllProperties` y `SetupProperty`

Sirven para que un mock mantenga un “estado interno” de propiedades automockeadas:

```csharp
var userMock = new Mock<IUser>();
userMock.SetupAllProperties();

// Ahora, al hacer:
userMock.Object.Name = "Ana";
Assert.Equal("Ana", userMock.Object.Name);
```

O bien puedes escoger propiedades concretas:

```csharp
userMock.SetupProperty(u => u.IsAdmin, false);
```

---

### ¿Cuándo usar cada uno?

|Método|Uso principal|
|---|---|
|**Setup**|Métodos; también getters/setters (genérico)|
|**SetupGet**|Sólo para propiedades de sólo lectura (getter)|
|**SetupSet**|Sólo para propiedades de sólo escritura (setter)|
|**Returns / Throws**|Definir retorno o excepción simulada|
|**ReturnsAsync / ThrowsAsync**|Para métodos asíncronos (`Task`, `ValueTask`)|
|**SetupSequence**|Series de valores/excepciones en sucesivas llamadas|
|**Verify**|Asegurar que algo efectivamente se llamó|
|**SetupAllProperties / SetupProperty**|Permitir que el mock almacene valores de propiedades|

Con esa caja de herramientas encima, podrás “falsificar” (mockear) casi cualquier interacción en tus **unit tests** de .NET con xUnit y Moq.