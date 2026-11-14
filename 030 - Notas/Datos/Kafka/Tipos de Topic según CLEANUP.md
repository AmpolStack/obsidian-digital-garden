---
estado: seed
tags:
  - stack/datos
  - type/concept
created: 2025-09-21
updated: 2026-06-22
---

## 🔹 1. ¿Cómo se llaman los "topics por defecto"?

- Cuando no configuras nada especial, Kafka crea un **topic con cleanup.policy=delete**.
    
- A estos se les suele llamar **“topics de retención por tiempo”** o simplemente **default topics**.
    
- Funcionan así:
    
    - Cada mensaje se guarda durante `retention.ms` (7 días por defecto).
        
    - Después de ese tiempo, los mensajes se eliminan aunque no se hayan consumido.
        
    - Los consumidores no afectan la eliminación (el broker borra igual).
        

👉 Ejemplo: un `employee.events` donde solo necesitas mantener los últimos 7 días de cambios.

---

## 🔹 2. Tipos principales de topics en Kafka

### ① **Delete log (default topic)**

- `cleanup.policy=delete`
    
- Borra mensajes según **tiempo (`retention.ms`)** o **tamaño máximo (`retention.bytes`)**.
    
- Es el más común.
    

📌 Ejemplo:

```bash
kafka-topics.sh --bootstrap-server localhost:9092 \
  --create --topic employee.events \
  --partitions 3 \
  --replication-factor 3 \
  --config retention.ms=604800000  # 7 días
```

---

### ② **Compact log (log-compacted topic)**

- `cleanup.policy=compact`
    
- Kafka mantiene solo la **última versión de cada clave**.
    
- Ideal para **caches distribuidas o snapshots**.
    

📌 Ejemplo:

```bash
kafka-topics.sh --bootstrap-server localhost:9092 \
  --create --topic employee.snapshot \
  --partitions 3 \
  --replication-factor 3 \
  --config cleanup.policy=compact
```

---

### ③ **Mixed log (compact + delete)**

- `cleanup.policy=compact,delete`
    
- Mezcla ambos:
    
    - Conserva la **última versión por clave**.
        
    - Borra registros viejos (aunque tengan la misma clave).
        
- Útil para datos transitorios pero con consistencia mínima.
    

📌 Ejemplo:

```bash
kafka-topics.sh --bootstrap-server localhost:9094 \
  --create --topic com.jobby.user.create-user \
  --partitions 3 \
  --replication-factor 3 \
  --config cleanup.policy=compact,delete \
  --config retention.ms=259200000  # 3 días
  
  
  /opt/kafka/bin/kafka-topics.sh \
  --bootstrap-server localhost:9093 \
  --create \
  --topic com.jobby.user.create-user \
  --partitions 3 \
  --replication-factor 3 \
  --config cleanup.policy=compact,delete \
  --config retention.ms=259200000
```

---

### ④ **Special purpose topics (DLQ, retry, temporal)**

No tienen una política distinta, pero se configuran con retenciones personalizadas:

- **Dead Letter Queue (DLQ):**
    
    - `cleanup.policy=delete`
        
    - Retención corta (ej. 1 día).
        
- **Retry topics:**
    
    - Igual que DLQ pero con consumo diferido.
        
- **Temporal topics:**
    
    - Retención de minutos u horas (`retention.ms=600000` = 10 min).
        

📌 Ejemplo:

```bash
kafka-topics.sh --bootstrap-server localhost:9092 \
  --create --topic employee.events.dlq \
  --partitions 1 \
  --replication-factor 1 \
  --config retention.ms=86400000  # 1 día
```

---

## 🔹 3. Entonces, ¿cuántos “tipos” reales existen?

En Kafka **solo existen dos políticas nativas**:

1. `cleanup.policy=delete` (default) → retention por tiempo/tamaño.
    
2. `cleanup.policy=compact` → solo última versión por clave.
    

👉 A partir de estas, puedes combinar configuraciones y darles usos distintos (DLQ, retry, snapshot, etc.).

---

## 🔹 4. Recap rápido

- **Topics por defecto** → `delete` (retención).
    
- **Compactados** → `compact` (última versión por clave).
    
- **Mixtos** → `compact,delete`.
    
- **Especiales (DLQ, retry, temporal)** → en realidad son `delete` con retention.ms muy corta.
    

---

⚡ Pregunta para afinar:  
¿Quieres que te arme un **cuadro comparativo resumido** (default vs compact vs mixed vs DLQ/retry) con ejemplos de uso en un sistema de RRHH como el tuyo (`employee.created`, `employee.snapshot`, etc.)?