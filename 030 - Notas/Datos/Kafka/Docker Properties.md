---
estado: seed
tags:
  - stack/datos
  - type/concept
created: 2025-09-15
updated: 2026-04-06
---

## 🔹 Variables comunes a Controller y Brokers

### `KAFKA_PROCESS_ROLES`

- **Qué hace**: Define el rol del nodo en KRaft (ya no se usa ZooKeeper).
    
- **Valores posibles**:
    
    - `controller` → nodo controlador (gestiona metadatos y quorum).
        
    - `broker` → nodo broker (almacena y sirve datos).
        
    - `controller,broker` → nodo mixto (menos recomendado en producción).
        

---

### `KAFKA_NODE_ID`

- **Qué hace**: Identificador único de cada nodo en el clúster.
    
- **Valores posibles**: Enteros únicos (ej: `1`, `2`, `3`).
    

---

### `CLUSTER_ID`

- **Qué hace**: Identificador único del clúster Kafka en KRaft.
    
- **Valores posibles**: UUID generado una vez (ej: `zyVweVkuT4mdd4..`).
    
- Se comparte en **todos los nodos** del mismo clúster.
    

---

### `KAFKA_CONTROLLER_LISTENER_NAMES`

- **Qué hace**: Define qué listeners se usarán para la comunicación del controller.
    
- **Valores posibles**:
    
    - `"CONTROLLER"` (el más común en KRaft).
        

---

### `KAFKA_CONTROLLER_QUORUM_VOTERS`

- **Qué hace**: Lista de nodos controllers que forman el quorum.
    
- **Formato**: `nodeId@host:port`.
    
- **Ejemplo**:
    
    - `1@kafka-controller:9092` (si tienes un único controller).
        
    - `1@controller1:9092,2@controller2:9092,3@controller3:9092` (para alta disponibilidad).
        

---

### `KAFKA_LISTENERS`

- **Qué hace**: Define en qué protocolos/puertos escucha Kafka.
    
- **Formato**: `<NAME>://<host>:<port>`.
    
- **Ejemplos**:
    
    - `PLAINTEXT://0.0.0.0:9093` (para un broker sin TLS).
        
    - `CONTROLLER://0.0.0.0:9092` (para el controller).
        

---

### `KAFKA_ADVERTISED_LISTENERS`

- **Qué hace**: Direcciones que Kafka anuncia a los clientes y a otros brokers.
    
- **Ejemplo**:
    
    - `PLAINTEXT://kafka-broker-one:9093`
        
- ⚠️ Importante: Aquí debe ir el **hostname accesible en la red Docker**, no `localhost`.
    

---

### `KAFKA_LISTENER_SECURITY_PROTOCOL_MAP`

- **Qué hace**: Asocia cada listener con un protocolo de seguridad.
    
- **Valores posibles**:
    
    - `PLAINTEXT:PLAINTEXT`
        
    - `SSL:SSL`
        
    - `SASL_PLAINTEXT:SASL_PLAINTEXT`
        
    - Combinaciones, ej: `"CONTROLLER:PLAINTEXT,PLAINTEXT:PLAINTEXT"`.
        

---

### `KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR`

- **Qué hace**: Número de réplicas para el tópico interno de offsets (controla commits de consumidores).
    
- **Valores posibles**: Entero ≥ 1.
    
- En clústeres de prueba con un broker → `1`.
    

---

### `KAFKA_TRANSACTION_STATE_LOG_MIN_ISR`

- **Qué hace**: Número mínimo de réplicas "in-sync" necesarias para los logs de transacciones.
    
- **Valores posibles**:
    
    - En producción → ≥ 2.
        
    - En pruebas → `1`.
        

---

### `KAFKA_TRANSACTION_STATE_LOG_REPLICATION_FACTOR`

- **Qué hace**: Número de réplicas para los logs de transacciones (usados en exactly-once semantics).
    
- **Valores posibles**:
    
    - Producción → 3.
        
    - Pruebas → 1.
        

---

### `KAFKA_GROUP_INITIAL_REBALANCE_DELAY_MS`

- **Qué hace**: Tiempo de espera antes de iniciar el rebalanceo de un consumer group.
    
- **Valores posibles**:
    
    - `0` → rebalance inmediato (útil en pruebas).
        
    - `3000` (3s, recomendado en producción).
        

---

## 🔹 Variables del Schema Registry

### `SCHEMA_REGISTRY_KAFKASTORE_BOOTSTRAP_SERVERS`

- **Qué hace**: Lista de brokers a los que se conecta el Schema Registry para almacenar los schemas.
    
- **Formato**: `PLAINTEXT://host:port[,host2:port2,...]`.
    
- **Ejemplo**:
    
    - `PLAINTEXT://kafka-broker-one:9093,PLAINTEXT://kafka-broker-two:9094,PLAINTEXT://kafka-broker-three:9095`.
        

---

### `SCHEMA_REGISTRY_HOST_NAME`

- **Qué hace**: Nombre con el que se identifica el Schema Registry en el clúster.
    
- **Ejemplo**:
    
    - `schema-registry`.
        

---

### `SCHEMA_REGISTRY_LISTENERS`

- **Qué hace**: Direcciones/puertos en los que el Schema Registry escucha peticiones HTTP.
    
- **Ejemplo**:
    
    - `http://0.0.0.0:8081`.