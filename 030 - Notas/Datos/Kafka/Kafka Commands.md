---
estado: semilla
tags:
- stack/datos
- tipo/concepto
created: 2025-09-16
updated: 2026-04-06
---

# Tutorial rápido (consola) para **manipular Kafka** — asumiendo el servidor ya está corriendo

A continuación tienes un **cheat-sheet** con los comandos más usados (crear/editar/eliminar topics, ver particiones/replicas, productores/consumidores, grupos, reasignaciones, configs, etc.). Sustituye rutas (`/opt/kafka/bin`), `broker:9092`, nombres y números por los tuyos.

> Nota: prefiero `--bootstrap-server broker:9092` (KRaft / versiones recientes). Si usas una versión antigua basada en ZooKeeper algunos comandos aceptan `--zookeeper host:2181` en lugar de `--bootstrap-server`.

---

## PATH / entrada típica

Si estás dentro del contenedor, usa la ruta al `bin` de Kafka:

```bash
export KAFKA=/opt/kafka
$KAFKA/bin/kafka-topics.sh --help
```

---

## 1) Topics — creación, listado, descripción, borrar, aumentar particiones

### Crear topic

```bash
$KAFKA/bin/kafka-topics.sh \
  --create \
  --topic mi_tema \
  --partitions 6 \
  --replication-factor 3 \
  --bootstrap-server broker1:9092
```

### Listar topics

```bash
$KAFKA/bin/kafka-topics.sh --list --bootstrap-server broker1:9092
```

### Describir topic (ver particiones, leader, replicas, ISR)

```bash
$KAFKA/bin/kafka-topics.sh \
  --describe \
  --topic mi_tema \
  --bootstrap-server broker1:9092
```

Salida típica:

```
Topic: mi_tema  PartitionCount:6  ReplicationFactor:3
  Partition: 0  Leader: 1  Replicas: 1,2,3  Isr: 1,2,3
  ...
```

### Aumentar número de particiones (solo aumentar)

```bash
$KAFKA/bin/kafka-topics.sh \
  --alter \
  --topic mi_tema \
  --partitions 12 \
  --bootstrap-server broker1:9092
```

**Importante:** no puedes reducir particiones.

### Borrar topic

```bash
$KAFKA/bin/kafka-topics.sh \
  --delete \
  --topic mi_tema \
  --bootstrap-server broker1:9092
```

> Requiere que `delete.topic.enable=true` en broker. Verifica con `kafka-configs.sh` si falla.

---

## 2) Modificar configuración de topic (retención, cleanup, max.message.bytes, etc.)

### Cambiar config (ej. retención a 7 días)

```bash
$KAFKA/bin/kafka-configs.sh \
  --bootstrap-server broker1:9092 \
  --alter \
  --entity-type topics \
  --entity-name mi_tema \
  --add-config retention.ms=604800000
```

### Ver configuración del topic

```bash
$KAFKA/bin/kafka-configs.sh \
  --bootstrap-server broker1:9092 \
  --describe \
  --entity-type topics \
  --entity-name mi_tema
```

Ejemplos de configs útiles:

- `retention.ms` (ms)
    
- `retention.bytes`
    
- `cleanup.policy=delete|compact`
    
- `min.insync.replicas`
    
- `max.message.bytes`
    

---

## 3) Cambiar replication factor (no directo) — reasignación de replicas

No existe comando `--alter --replication-factor`. Debes **reasignar** particiones. Flujo:

1. Generar JSON propuesto (o crear manualmente):
    

```bash
$KAFKA/bin/kafka-reassign-partitions.sh \
  --bootstrap-server broker1:9092 \
  --generate \
  --topics-to-move-json-file topics.json \
  --broker-list "1,2,3,4"
```

`topics.json` ejemplo (si solo quieres generar para `mi_tema`):

```json
{"topics":[{"topic":"mi_tema"}],"version":1}
```

2. Revisar el JSON generado y editar `replicas` por partición si quieres controlar orden.
    
3. Ejecutar reasignación:
    

```bash
$KAFKA/bin/kafka-reassign-partitions.sh \
  --bootstrap-server broker1:9092 \
  --reassignment-json-file reassignment.json \
  --execute
```

4. Verificar:
    

```bash
$KAFKA/bin/kafka-reassign-partitions.sh \
  --bootstrap-server broker1:9092 \
  --reassignment-json-file reassignment.json \
  --verify
```

> Ten cuidado: cambiar RF implica transferencia de datos y uso de red; planifica mantenimiento o hazlo con throttling.

---

## 4) Productores y consumidores de consola (testing)

### Productor rápido (stdin)

```bash
$KAFKA/bin/kafka-console-producer.sh \
  --topic mi_tema \
  --bootstrap-server broker1:9092
# luego escribe líneas y Enter → se envían
```

### Consumidor (leer nuevos mensajes)

```bash
$KAFKA/bin/kafka-console-consumer.sh \
  --topic mi_tema \
  --bootstrap-server broker1:9092 \
  --group mi_grupo \
  --from-beginning
```

- `--from-beginning` lee desde el principio.
    
- Omite `--group` para consumir sin grupo (lectura simple).
    

---

## 5) Consumer groups — ver estado, lag, reset offsets

### Ver consumidores y lag de un grupo

```bash
$KAFKA/bin/kafka-consumer-groups.sh \
  --bootstrap-server broker1:9092 \
  --describe \
  --group mi_grupo
```

Salida: partición, current offset, log end offset, lag, consumer id, client id, host.

### Resetear offsets (ej.: llevar al inicio)

```bash
$KAFKA/bin/kafka-consumer-groups.sh \
  --bootstrap-server broker1:9092 \
  --group mi_grupo \
  --topic mi_tema \
  --reset-offsets \
  --to-earliest \
  --execute
```

O desplazar por `--shift-by -10` o `--to-offset <n>`. **Práctica con cuidado**; puedes perder o volver a procesar mensajes.

---

## 6) Obtener offsets actuales (GetOffsetShell)

Últimos offsets por partición:

```bash
$KAFKA/bin/kafka-run-class.sh kafka.tools.GetOffsetShell \
  --broker-list broker1:9092 --topic mi_tema --time -1
# time -1 -> latest; -2 -> earliest
```

---

## 7) Ver cluster / brokers / metadata

### Ver versiones API / brokers disponibles

```bash
$KAFKA/bin/kafka-broker-api-versions.sh --bootstrap-server broker1:9092
```

### Ver metadata usando kafka-topics (sin topic)

```bash
$KAFKA/bin/kafka-topics.sh --list --bootstrap-server broker1:9092
```

---

## 8) Seguridad / ACLs (si usas ACLs)

Añadir ACL de lectura a un usuario:

```bash
$KAFKA/bin/kafka-acls.sh \
  --bootstrap-server broker1:9092 \
  --add \
  --allow-principal User:Alice \
  --operation Read \
  --topic mi_tema
```

Listar ACLs:

```bash
$KAFKA/bin/kafka-acls.sh --bootstrap-server broker1:9092 --list
```

---

## 9) Performance / pruebas de carga

Generar mensajes de prueba (producer perf test):

```bash
$KAFKA/bin/kafka-producer-perf-test.sh \
  --topic mi_tema --num-records 100000 --record-size 100 \
  --throughput 1000 --producer-props bootstrap.servers=broker1:9092
```

Consumer perf test existe también (`kafka-consumer-perf-test.sh`).

---

## 10) Troubleshooting & recomendaciones rápidas

- `replication-factor <= número_de_brokers`. Si pones 3 réplicas pero tienes 2 brokers fallará.
    
- `min.insync.replicas` combinado con `acks=all` en productor protege durabilidad.
    
- Aumentar particiones **rompe orden por clave** si repartes claves entre particiones; orden solo se garantiza por partición.
    
- Si consumers están ociosos: comprueba `kafka-consumer-groups.sh --describe` (asignaciones).
    
- Para ver distribución física usa `kafka-topics.sh --describe` (Leader, Replicas, ISR).
    
- Antes de reasignar replicas en producción, prueba en staging y controla el tráfico; es costoso.
    

---

## 11) Ejemplo práctico: flujo completo (crear topic, producir, consumir, describir)

```bash
# 1. Crear
$KAFKA/bin/kafka-topics.sh --create --topic pedidos --partitions 4 --replication-factor 3 --bootstrap-server broker1:9092

# 2. Producir
echo -e "m1\nm2\nm3" | $KAFKA/bin/kafka-console-producer.sh --topic pedidos --bootstrap-server broker1:9092

# 3. Describir (ver particiones y leaders)
$KAFKA/bin/kafka-topics.sh --describe --topic pedidos --bootstrap-server broker1:9092

# 4. Consumir desde el inicio (grupo de prueba)
$KAFKA/bin/kafka-console-consumer.sh --topic pedidos --bootstrap-server broker1:9092 --from-beginning --group grupo_test

# 5. Ver estado del grupo
$KAFKA/bin/kafka-consumer-groups.sh --bootstrap-server broker1:9092 --describe --group grupo_test
```

---

Si quieres, puedo:

- Generarte un **cheat-sheet imprimible** en texto o Markdown con tus rutas y brokers ya rellenados.
    
- Preparar **ejemplos concretos** adaptados a la estructura de tu cluster (nº brokers, nombres) — pega aquí `kafka-topics.sh --describe` de un topic o la salida de `docker ps` y lo adapto.