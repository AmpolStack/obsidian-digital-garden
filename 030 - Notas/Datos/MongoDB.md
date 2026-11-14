---
estado: seed
tags:
  - stack/datos
  - type/concept
created: 2025-10-17
updated: 2026-04-06
---

Aquí tienes un **tutorial práctico paso a paso** para que te familiarices con las operaciones básicas de MongoDB usando la consola (`mongosh`) y, al final, cómo hacer lo mismo desde Java con Spring Data MongoDB.

---

## 1. Arrancar MongoDB y abrir la shell

1. **Inicia el servidor**
    
    ```bash
    # Linux/macOS (si lo instalaste con brew)
    brew services start mongodb-community
    
    # Windows
    "C:\Program Files\MongoDB\Server\<versión>\bin\mongod.exe"
    ```
    
2. **Abre la shell**
    
    ```bash
    mongosh
    ```
    

---

## 2. Seleccionar (o crear) una base de datos

```js
// Moverse o crear “miapp”
use miapp  
// Comprueba la base activa
db  
```

---

## 3. Crear o listar colecciones

- **Listar** todas las colecciones de la base actual:
    
    ```js
    show collections
    ```
    
- **Crear** una colección manualmente (opcional):
    
    ```js
    db.createCollection("usuarios")
    ```
    

> Si insertas en una colección que no existe, Mongo la crea automáticamente.

---

## 4. Insertar documentos

### 4.1. Uno solo

```js
db.usuarios.insertOne({
  nombre: "Ana",
  email: "ana@ejemplo.com",
  edad: 28,
  intereses: ["lectura","viajes"]
})
```

### 4.2. Varios a la vez

```js
db.usuarios.insertMany([
  { nombre: "Luis", email: "luis@ejemplo.com", edad: 35 },
  { nombre: "María", email: "maria@ejemplo.com", edad: 22 }
])
```

---

## 5. Consultar documentos

### 5.1. Todos los documentos

```js
db.usuarios.find()
```

### 5.2. Con filtro


```js
// Encontrar menores de 30
db.usuarios.find({ edad: { $lt: 30 } })

// Encontrar por email exacto
db.usuarios.findOne({ email: "ana@ejemplo.com" })
```

### 5.3. Proyección (seleccionar campos)

```js
// Solo nombre y email, sin _id
db.usuarios.find(
  { edad: { $gt: 20 } },
  { nombre: 1, email: 1, _id: 0 }
)
```

### 5.4. Ordenar, paginar

```js
db.usuarios.find()
  .sort({ edad: -1 })   // descendente por edad
  .skip(0)              // saltar primeros
  .limit(10)            // máximo 10 resultados
```

---

## 6. Actualizar documentos

### 6.1. updateOne

```js
db.usuarios.updateOne(
  { nombre: "Ana" },
  { 
    $set: { edad: 29 },         // cambia edad a 29
    $push: { intereses: "arte" } // añade “arte” al array
  }
)
```

### 6.2. updateMany

```js
db.usuarios.updateMany(
  { edad: { $gt: 30 } },
  { $inc: { edad: 1 } }  // suma +1 a la edad
)
```

### 6.3. replaceOne (reemplazo completo)

```js
db.usuarios.replaceOne(
  { email: "luis@ejemplo.com" },
  { nombre: "Luis P.", email: "luis@ejemplo.com", edad: 36 }
)
```

---

## 7. Eliminar documentos o colecciones

### 7.1. deleteOne / deleteMany

```js
// Borra un usuario específico
db.usuarios.deleteOne({ nombre: "María" })

// Borra todos mayores o iguales a 35
db.usuarios.deleteMany({ edad: { $gte: 35 } })
```

### 7.2. Dropear colección o base

```js
db.usuarios.drop()     // elimina solo la colección
db.dropDatabase()      // elimina la base completa “miapp”
```

---

## 8. Índices

### 8.1. Crear índices

```js
// Índice ascendente simple en email
db.usuarios.createIndex({ email: 1 })

// Índice único en nombre de usuario
db.usuarios.createIndex(
  { nombre: 1 },
  { unique: true }
)

// Índice compuesto: edad asc, email desc
db.usuarios.createIndex(
  { edad: 1, email: -1 }
)
```

### 8.2. Listar y eliminar índices

```js
db.usuarios.getIndexes()
db.usuarios.dropIndex("nombre_1")  // por nombre o especificación
```

---

## 9. Agregaciones básicas

```js
db.usuarios.aggregate([
  { $match: { edad: { $gte: 18 } } },
  { $group: { _id: null, promedioEdad: { $avg: "$edad" } } },
  { $project: { _id: 0, promedioEdad: 1 } }
])
```

---

## 10. Uso desde Java con Spring Data MongoDB

1. **Dependencia** (pom.xml):
    
    ```xml
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-data-mongodb</artifactId>
    </dependency>
    ```
    
2. **Configurar conexión** (`application.yml`):
    
    ```yaml
    spring:
      data:
        mongodb:
          uri: mongodb://localhost:27017/miapp
    ```
    
3. **Documento/Entidad**:
    
    ```java
    @Document("usuarios")
    public class Usuario {
      @Id private String id;
      private String nombre;
      private String email;
      private int edad;
      private List<String> intereses;
      // getters y setters
    }
    ```
    
4. **Repositorio**:
    
    ```java
    public interface UsuarioRepository
        extends MongoRepository<Usuario, String> {
      List<Usuario> findByEdadGreaterThan(int edad);
    }
    ```
    
5. **Uso en servicio**:
    
    ```java
    @Service
    public class UsuarioService {
      private final UsuarioRepository repo;
      public UsuarioService(UsuarioRepository repo){ this.repo = repo; }
    
      public Usuario crear(Usuario u) {
        return repo.insert(u);
      }
      public List<Usuario> mayoresDe(int edad) {
        return repo.findByEdadGreaterThan(edad);
      }
      public void borrarPorId(String id) {
        repo.deleteById(id);
      }
    }
    ```
    

---

¡Con esto tienes cubierto desde la consola hasta integración en Java! Si quieres ejemplos más avanzados (transacciones, GridFS, estadísticas de rendimiento), avísame.