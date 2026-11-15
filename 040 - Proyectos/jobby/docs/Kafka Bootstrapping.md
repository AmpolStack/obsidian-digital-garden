---
status: seed
tags:
  - type/project
created: 2025-10-06
updated: 2026-04-06
---

```bash
export KAFKA=/opt/kafka

$KAFKA/bin/kafka-topics.sh \
--create \
--topic com.jobby.messaging.event.employee.created.v1 \
--partitions 2 \
--replication-factor 2 \
--config retention.ms=604800000 \ 
--bootstrap-server first-broker:9093

```

```bash

$KAFKA/bin/kafka-topics.sh \
--create \
--topic com.jobby.messaging.event.business.created.v1 \
--partitions 2 \
--replication-factor 2 \
--config retention.ms=604800000 \ 
--bootstrap-server first-broker:9093 \

```
## List Topics
```bash
$KAFKA/bin/kafka-topics.sh --list --bootstrap-server first-broker:9093
```
# Provee Topic
```bash
$KAFKA/bin/kafka-topics.sh \
  --describe \
  --topic com.jobby.messaging.event.employee.created.v1 \
  --bootstrap-server first-broker:9093
```

