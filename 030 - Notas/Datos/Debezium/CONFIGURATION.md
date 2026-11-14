---
estado: seed
tags:
  - stack/datos
  - type/concept
created: 2025-10-21
updated: 2026-04-06
---

```yml
environment:
  # ============ CONEXIÓN A KAFKA ============
  BOOTSTRAP_SERVERS: first-broker:9093,second-broker:9094,third-broker:9095
  # Lista de brokers de Kafka donde se conectará Kafka Connect
  # Usa los nombres internos de Docker (no localhost)
  
  # ============ IDENTIFICACIÓN DEL CLUSTER ============
  GROUP_ID: debezium-connect-cluster
  # ID único para este cluster de Kafka Connect
  # Si tienes múltiples clusters de Connect, cada uno debe tener un GROUP_ID diferente
  
  # ============ TOPICS INTERNOS DE KAFKA CONNECT ============
  # Kafka Connect necesita 3 topics internos para su funcionamiento:
  
  CONFIG_STORAGE_TOPIC: debezium_connect_configs
  # Almacena las CONFIGURACIONES de los conectores
  # Cuando creas/actualizas un conector, se guarda aquí
  # Los nombres son arbitrarios, pero deben ser únicos
  
  OFFSET_STORAGE_TOPIC: debezium_connect_offsets
  # Almacena la POSICIÓN actual de lectura en el binlog
  # Ejemplo: "He leído hasta la posición 12345 del binlog mysql-bin.000003"
  # CRÍTICO: Si pierdes esto, Debezium no sabrá desde dónde continuar
  
  STATUS_STORAGE_TOPIC: debezium_connect_statuses
  # Almacena el ESTADO de cada conector (RUNNING, FAILED, PAUSED)
  # También guarda información de tasks y errores
  
  # ============ FACTORES DE REPLICACIÓN ============
  CONFIG_STORAGE_REPLICATION_FACTOR: 1
  OFFSET_STORAGE_REPLICATION_FACTOR: 1
  STATUS_STORAGE_REPLICATION_FACTOR: 1
  # Cuántas copias de cada topic interno
  # 1 = solo una copia (OK para desarrollo)
  # 3 = tres copias (RECOMENDADO para producción)
  # No puede ser mayor que el número de brokers disponibles
  
  # ============ SERIALIZACIÓN ============
  KEY_CONVERTER: org.apache.kafka.connect.json.JsonConverter
  VALUE_CONVERTER: org.apache.kafka.connect.json.JsonConverter
  # Cómo serializar los mensajes (JSON por defecto)
  # Para Avro: io.confluent.connect.avro.AvroConverter
  
  KEY_CONVERTER_SCHEMAS_ENABLE: "false"
  VALUE_CONVERTER_SCHEMAS_ENABLE: "false"
  # false = Solo datos sin schema embebido
  # true = Incluye schema en cada mensaje (más pesado)
  
  # ============ CONFIGURACIÓN DE RED ============
  CONNECT_REST_ADVERTISED_HOST_NAME: kafka-connect
  # Nombre del host para la API REST (usado por otros servicios)
  
  CONNECT_PLUGIN_PATH: /kafka/connect
  # Directorio donde Kafka Connect busca plugins (conectores)
```

