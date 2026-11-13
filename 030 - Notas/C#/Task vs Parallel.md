---
estado: semilla
tags:
- stack/backend
- tipo/concepto
created: 2025-11-14
updated: 2026-04-06
---

Vamos paso a paso, de forma **muy clara** y con ejemplos prácticos.

---

# 🧠 1. ¿Qué es _CPU-bound_?

Significa que la tarea está **limitada por la capacidad de cálculo de la CPU**.

El tiempo se va en “pensar” o “procesar”.

### Ejemplos de CPU-bound:

- Calcular hashes (SHA256, bcrypt, etc.)
    
- Procesar imágenes o videos
    
- Comprimir/Descomprimir archivos
    
- Hacer cálculos matemáticos pesados
    
- Machine learning
    
- Cifrado/descifrado
    
- Parsers grandes
    

📌 En CPU-bound, la CPU trabaja al 100%.  
📌 Más hilos **NO** siempre significan más velocidad (incluso puede empeorar).  
📌 Necesitas aprovechar **todos los nucleos** eficientemente.

---

# 🧠 2. ¿Qué es _I/O-bound_?

Significa que la tarea está **limitada por recursos externos**, no por la CPU.

El tiempo se va **esperando**:

- Esperar a que un archivo se lea desde el disco
    
- Esperar respuesta HTTP
    
- Esperar una consulta a BD
    
- Esperar a que llegue un paquete de red
    
- Esperar a que un archivo se escriba
    

📌 Aquí la CPU está _inactiva_, esperando.  
📌 Los hilos están dormidos la mayor parte del tiempo.  
📌 Los hilos extras **no ayudan**, porque el cuello de botella es externo.

---

# 🔧 3. ¿Por qué `Task.WhenAll` es menos eficiente para tareas CPU-bound?

Muy simple:

### ✔ `Parallel.For` usa **ThreadPool optimizado para trabajo intensivo**

- Balancea carga entre cores
    
- Minimiza creación de hilos
    
- Evita cambios de contexto innecesarios
    
- Hace partición inteligente del trabajo
    
- Aprovecha SIMD cuando puede
    
- Escala con número de cores reales
    

`Parallel` fue diseñado con **CPU-bound** en mente.

---

### ❌ `Task.WhenAll` + `Task.Run` NO está optimizado para CPU pura

Cuando usas:

```csharp
await Task.WhenAll(list.Select(x => Task.Run(() => Pesado(x))));
```

pasa esto:

1. Creas **muchos tasks**
    
2. Cada task pide un **hilo** del ThreadPool
    
3. La CPU se sobrecarga manejando:
    
    - scheduling
        
    - cambios de contexto
        
    - colas de tasks
        
    - sincronización
        
4. Puedes terminar **saturando** el thread pool
    
5. El rendimiento es peor que usar solo los cores disponibles
    

### Resultado:

En vez de usar 8 cores, terminas “rebotando” 50 hilos entre 8 cores.

Eso es muy ineficiente.

---

# 💡 Ejemplo real: CPU-bound

```csharp
Parallel.For(0, 10_000_000, i =>
{
    Math.Sqrt(i);
});
```

Esto puede ser muy rápido.

Si lo haces con `Task.Run` + `WhenAll` así:

```csharp
var tasks = Enumerable.Range(0, 10_000_000)
    .Select(i => Task.Run(() => Math.Sqrt(i)));

await Task.WhenAll(tasks);
```

➡ **Peor rendimiento, más memoria, más overhead**  
➡ Puede incluso **colapsar** el ThreadPool

---

# 💡 Ejemplo real: I/O-bound

```csharp
var tasks = urls.Select(url => http.GetStringAsync(url));
var results = await Task.WhenAll(tasks);
```

Aquí:

- Sin hilos extra
    
- Casi no consume CPU
    
- Miles de operaciones concurrentes sin costo
    
- Perfecto para `WhenAll`
    

Usar `Parallel` aquí empeora todo.

---

# 🧠 4. Regla definitiva (fácil de recordar)

|Tipo de tarea|Ejemplo|Solución eficiente|
|---|---|---|
|CPU-bound|Procesar imágenes, criptografía, parsers|`Parallel.For`, `Parallel.ForEach`, PLINQ|
|I/O-bound|Leer archivos, HTTP, BD, sockets|`await Task.WhenAll`|

---

# 📌 Explicación en una frase

> **`Parallel` maximiza el uso del CPU;  
> `WhenAll` maximiza la concurrencia sin usar CPU.**

---

# Si quieres te muestro benchmarks reales comparando ambos (código completo). ¿Te gustaría?