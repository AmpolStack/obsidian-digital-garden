---
status: seed
tags:
  - stack/datos
  - type/concept
created: 2025-09-16
updated: 2026-04-06
---


> Nota rápida: Apache Kafka 4.0 ofrece ya imagen oficial `apache/kafka:4.0.0` y KRaft es el modo recomendado (eliminando ZooKeeper). Te dejo fuentes oficiales para los puntos clave. ([Apache Kafka](https://kafka.apache.org/downloads?utm_source=chatgpt.com "Download - Apache Kafka"), [docs.confluent.io](https://docs.confluent.io/platform/current/installation/docker/config-reference.html?utm_source=chatgpt.com "Docker Image Configuration Reference for Confluent ..."))

---

# 1) Resumen de lo que haremos

1. Generar un `CLUSTER_ID` (una vez).
    
2. Crear `docker-compose.yml` para arrancar un broker KRaft (modo combinado local).
    
3. Levantar Kafka en Docker.
    
4. Crear topic de prueba.
    
5. Código Java (Maven) para Producer y Consumer (Java 17, `kafka-clients:4.0.0`).
    

(El enfoque usa **modo combinado** `controller+broker` para desarrollo local; en producción querrás controladores separados y varios brokers). Ejemplos y recomendaciones sobre KRaft + Docker: oficiales y community. ([docs.confluent.io](https://docs.confluent.io/platform/current/installation/docker/config-reference.html?utm_source=chatgpt.com "Docker Image Configuration Reference for Confluent ..."), [Medium](https://medium.com/%40katyagorshkova/docker-compose-for-running-kafka-in-kraft-mode-20c535c48b1a?utm_source=chatgpt.com "Docker Compose for Running Kafka in Kraft Mode"))

---

# 2) Generar el CLUSTER_ID (único paso previo)

KRaft necesita un **CLUSTER_ID** único. Lo generas con la herramienta incluida en la imagen:

```bash
# generar UUID de cluster (dev/host)
docker run --rm apache/kafka:4.0.0 opt/kafka/kafka-storage.sh random-uuid
# salida algo como: Kq7W4Xw0S1-...  (cópialo)
```

Guarda ese valor (ej: `MY_CLUSTER_ID=Kq7W4Xw0S1-...`) — lo usarás como variable `CLUSTER_ID` en docker-compose. (Referencia: docs Confluent y Apache sobre KRaft + docker). ([docs.confluent.io](https://docs.confluent.io/platform/current/installation/docker/config-reference.html?utm_source=chatgpt.com "Docker Image Configuration Reference for Confluent ..."), [Apache Kafka](https://kafka.apache.org/downloads?utm_source=chatgpt.com "Download - Apache Kafka"))

---

# 3) `docker-compose.yml` (single-node KRaft para desarrollo)

Crea un directorio `kafka-4-kraft/` y dentro crea `docker-compose.yml` con esto (reemplaza `CLUSTER_ID` por el UUID que generaste):

```yaml
version: "3.8"
services:
  kafka:
    image: apache/kafka:4.0.0
    container_name: kafka-4-kraft
    hostname: kafka
    ports:
      - "9092:9092"   # cliente PLAINTEXT
      - "9093:9093"   # controller listener (interno)
    environment:
      KAFKA_PROCESS_ROLES: "broker,controller"
      KAFKA_NODE_ID: "1"
      # el CLUSTER_ID que generaste:
      CLUSTER_ID: "REPLACE_WITH_YOUR_CLUSTER_ID"
      # listeners: broker en 9092, controller en 9093
      KAFKA_LISTENERS: "PLAINTEXT://0.0.0.0:9092,CONTROLLER://0.0.0.0:9093"
      KAFKA_CONTROLLER_LISTENER_NAMES: "CONTROLLER"
      KAFKA_CONTROLLER_QUORUM_VOTERS: "1@kafka:9093"
      # defaults útiles para single-node en dev:
      KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: "1"
      KAFKA_TRANSACTION_STATE_LOG_MIN_ISR: "1"
      KAFKA_TRANSACTION_STATE_LOG_REPLICATION_FACTOR: "1"
      KAFKA_GROUP_INITIAL_REBALANCE_DELAY_MS: "0"
    volumes:
      - kafka_data:/var/lib/kafka/data
    healthcheck:
      test: ["CMD-SHELL","/bin/kafka-broker-api-versions --bootstrap-server localhost:9092 || exit 1"]
      interval: 10s
      timeout: 5s
      retries: 10

volumes:
  kafka_data:
```

**Notas importantes**

- `KAFKA_PROCESS_ROLES=broker,controller` pone a este nodo como broker y controlador (modo combinado, OK para dev). Para prod se usan roles separados y múltiples controladores. ([docs.confluent.io](https://docs.confluent.io/platform/current/installation/docker/config-reference.html?utm_source=chatgpt.com "Docker Image Configuration Reference for Confluent ..."), [Medium](https://medium.com/%40katyagorshkova/docker-compose-for-running-kafka-in-kraft-mode-20c535c48b1a?utm_source=chatgpt.com "Docker Compose for Running Kafka in Kraft Mode"))
    
- `KAFKA_CONTROLLER_QUORUM_VOTERS` apunta a `1@kafka:9093` para un quorum de 1 (dev). En prod necesitarás >=3 votantes. ([Medium](https://gsfl3101.medium.com/kafka-raft-kraft-cluster-configuration-from-dev-to-prod-part-1-8a844fabf804?utm_source=chatgpt.com "Kafka raft (KRaft) cluster configuration from dev to prod — part 1"))
    

---

# 4) Arrancar el stack

1. Edita `docker-compose.yml` y pega tu `CLUSTER_ID`.
    
2. Levanta:
    

```bash
docker compose up -d
```

3. Ver logs:
    

```bash
docker logs -f kafka-4-kraft
```

Cuando veas que el broker aceptó listeners/servicios, está listo. Si necesitas crear topics desde linea de comandos dentro del container:

```bash
# entrar al container
docker exec --workdir /opt/kafka/bin/ -it kafka-4-kraft sh
# crear topic
./kafka-topics.sh --bootstrap-server localhost:9092 --create --topic demo-topic --partitions 3 --replication-factor 1
# listar topics
./kafka-topics.sh --bootstrap-server localhost:9092 --list
```

(Guía rápida de Apache para uso con Docker). ([Apache Kafka](https://kafka.apache.org/quickstart?utm_source=chatgpt.com "Apache Kafka Quickstart"), [Docker Documentation](https://docs.docker.com/guides/kafka/?utm_source=chatgpt.com "Developing event-driven applications with Kafka and Docker"))

---

# 5) Proyecto Java (Maven) — estructura mínima

Crea un proyecto Maven (Java 17). `pom.xml` mínimo:

```xml
<project ...>
  <modelVersion>4.0.0</modelVersion>
  <groupId>com.example</groupId>
  <artifactId>kafka-java-4</artifactId>
  <version>0.1.0</version>
  <properties>
    <maven.compiler.source>17</maven.compiler.source>
    <maven.compiler.target>17</maven.compiler.target>
    <kafka.clients.version>4.0.0</kafka.clients.version>
  </properties>
  <dependencies>
    <dependency>
      <groupId>org.apache.kafka</groupId>
      <artifactId>kafka-clients</artifactId>
      <version>${kafka.clients.version}</version>
    </dependency>
    <!-- SLF4J simple (para logs sencillos en desarrollo) -->
    <dependency>
      <groupId>org.slf4j</groupId>
      <artifactId>slf4j-simple</artifactId>
      <version>2.0.9</version>
    </dependency>
  </dependencies>
</project>
```

---

# 6) Producer Java (simple, sync send + callback)

`src/main/java/com/example/producer/SimpleProducer.java`:

```java
package com.example.producer;

import org.apache.kafka.clients.producer.*;
import org.apache.kafka.common.serialization.StringSerializer;

import java.util.Properties;

public class SimpleProducer {
    public static void main(String[] args) {
        String bootstrap = "localhost:9092";
        String topic = "demo-topic";

        Properties props = new Properties();
        props.put(ProducerConfig.BOOTSTRAP_SERVERS_CONFIG, bootstrap);
        props.put(ProducerConfig.CLIENT_ID_CONFIG, "simple-producer-1");
        props.put(ProducerConfig.KEY_SERIALIZER_CLASS_CONFIG, StringSerializer.class.getName());
        props.put(ProducerConfig.VALUE_SERIALIZER_CLASS_CONFIG, StringSerializer.class.getName());
        // optional: batch/linger/etc tuning for throughput in prod
        props.put(ProducerConfig.ACKS_CONFIG, "all");

        try (KafkaProducer<String, String> producer = new KafkaProducer<>(props)) {
            for (int i = 1; i <= 10; i++) {
                String key = "key-" + i;
                String value = "mensaje-" + i;
                ProducerRecord<String, String> record = new ProducerRecord<>(topic, key, value);

                producer.send(record, (metadata, exception) -> {
                    if (exception != null) {
                        System.err.println("Error enviando: " + exception.getMessage());
                    } else {
                        System.out.printf("Enviado -> topic=%s partition=%d offset=%d%n",
                                metadata.topic(), metadata.partition(), metadata.offset());
                    }
                });
            }
            // asegurar envío
            producer.flush();
        }
    }
}
```

---

# 7) Consumer Java (poll loop con commit manual)

`src/main/java/com/example/consumer/SimpleConsumer.java`:

```java
package com.example.consumer;

import org.apache.kafka.clients.consumer.*;
import org.apache.kafka.common.serialization.StringDeserializer;

import java.time.Duration;
import java.util.Collections;
import java.util.Properties;

public class SimpleConsumer {
    public static void main(String[] args) {
        String bootstrap = "localhost:9092";
        String topic = "demo-topic";
        String groupId = "demo-group-1";

        Properties props = new Properties();
        props.put(ConsumerConfig.BOOTSTRAP_SERVERS_CONFIG, bootstrap);
        props.put(ConsumerConfig.GROUP_ID_CONFIG, groupId);
        props.put(ConsumerConfig.KEY_DESERIALIZER_CLASS_CONFIG, StringDeserializer.class.getName());
        props.put(ConsumerConfig.VALUE_DESERIALIZER_CLASS_CONFIG, StringDeserializer.class.getName());
        // desactivar auto-commit y hacer commits controlados
        props.put(ConsumerConfig.ENABLE_AUTO_COMMIT_CONFIG, "false");
        props.put(ConsumerConfig.AUTO_OFFSET_RESET_CONFIG, "earliest");

        try (KafkaConsumer<String, String> consumer = new KafkaConsumer<>(props)) {
            consumer.subscribe(Collections.singletonList(topic));
            while (true) {
                ConsumerRecords<String, String> records = consumer.poll(Duration.ofMillis(100));
                if (records.isEmpty()) {
                    // en un ejemplo real podrías sleep/backoff
                    continue;
                }
                for (ConsumerRecord<String, String> r : records) {
                    System.out.printf("Recibido -> topic=%s partition=%d offset=%d key=%s value=%s%n",
                            r.topic(), r.partition(), r.offset(), r.key(), r.value());
                    // procesar mensaje...
                }
                // commit sincronizado después de procesar
                consumer.commitSync();
            }
        }
    }
}
```

**Notas**:

- `group.id` es lo que crea el `Consumer Group`. Si sólo ejecutas un consumer con ese `group.id`, será el único miembro.
    
- Si ejecutas otro proceso con distinto `group.id`, podrás leer el mismo topic de forma independiente (cada grupo mantiene su propio offset).
    

---

# 8) Crear topic desde Java (AdminClient) — opcional

Puedes crear topics programáticamente con `AdminClient`:

```java
import org.apache.kafka.clients.admin.AdminClient;
import org.apache.kafka.clients.admin.NewTopic;
import java.util.Properties;
import java.util.List;

Properties props = new Properties();
props.put("bootstrap.servers", "localhost:9092");
try (AdminClient admin = AdminClient.create(props)) {
    NewTopic topic = new NewTopic("demo-topic", 3, (short)1);
    admin.createTopics(List.of(topic)).all().get();
}
```

---

# 9) Tests / comprobar que funciona

1. Levanta Docker Compose.
    
2. Entra al container y crea `demo-topic` (si no lo creaste).
    
3. Ejecuta `SimpleProducer` (desde tu IDE o `mvn exec:java`).
    
4. Ejecuta `SimpleConsumer` y verás los mensajes.
    

---

# 10) Buenas prácticas y recomendaciones rápidas

- **Dev vs Prod**: el `docker-compose` de arriba es para desarrollo/local. En prod: múltiples brokers, controladores separados, seguridad (SASL/SSL), tuning de réplica/ISR y almacenamiento. ([Medium](https://gsfl3101.medium.com/kafka-raft-kraft-cluster-configuration-from-dev-to-prod-part-1-8a844fabf804?utm_source=chatgpt.com "Kafka raft (KRaft) cluster configuration from dev to prod — part 1"), [Instaclustr](https://www.instaclustr.com/education/apache-spark/running-apache-kafka-kraft-on-docker-tutorial-and-best-practices/?utm_source=chatgpt.com "Running Apache Kafka® KRaft on Docker: Tutorial and ..."))
    
- **Schema & serialización**: en producción usa Avro o Protobuf con Schema Registry si necesitas fuertes contratos de esquema (Confluent Platform ofrece Schema Registry). ([Apache Kafka](https://kafka.apache.org/downloads?utm_source=chatgpt.com "Download - Apache Kafka"), [Confluent](https://developer.confluent.io/confluent-tutorials/kafka-on-docker/?utm_source=chatgpt.com "How to run Kafka locally with Docker"))
    
- **Monitoreo**: exporta JMX a Prometheus/Grafana o usa Confluent Control Center / Confluent Cloud para observabilidad. ([Confluent](https://developer.confluent.io/confluent-tutorials/kafka-on-docker/?utm_source=chatgpt.com "How to run Kafka locally with Docker"))
    

---

# 11) Fuentes principales (lectura y referencia)

- Apache Kafka downloads / imágenes docker oficiales (4.0.0). ([Apache Kafka](https://kafka.apache.org/downloads?utm_source=chatgpt.com "Download - Apache Kafka"))
    
- Confluent: guía sobre KRaft / variables para docker-compose (ej: `KAFKA_PROCESS_ROLES`, `CLUSTER_ID`). ([docs.confluent.io](https://docs.confluent.io/platform/current/installation/docker/config-reference.html?utm_source=chatgpt.com "Docker Image Configuration Reference for Confluent ..."))
    
- Quickstart y ejemplos Docker + KRaft en la comunidad (Medium / Dev.to / Docker docs). ([Medium](https://medium.com/%40kinneko-de/kafka-4-kraft-docker-compose-874d8f1ffd9b?utm_source=chatgpt.com "Kafka 4 + KRaft + Docker Compose"), [DEV Community](https://dev.to/deeshath/apache-kafka-kraft-mode-setup-5nj?utm_source=chatgpt.com "Apache Kafka - KRaft Mode: Setup"), [Docker Documentation](https://docs.docker.com/guides/kafka/?utm_source=chatgpt.com "Developing event-driven applications with Kafka and Docker"))
    

---

Si quieres, en el siguiente paso puedo:

- Generarte un `docker-compose.yml` **multi-broker** (3 brokers + 3 controladores) ya formateado y listo, con scripts para generar `CLUSTER_ID` automáticamente.
    
- O convertir los ejemplos Java a **Spring Boot (Spring Kafka)** para integrarlo como microservicio.
    

¿Qué prefieres que haga ahora?