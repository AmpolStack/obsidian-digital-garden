---
status: seed
tags:
  - stack/datos
  - type/concept
created: 2025-10-22
updated: 2026-04-06
---

Excelente pregunta 🔥  
Debezium (a través de **Kafka Connect REST API**) expone una **API HTTP completa** que te permite administrar, monitorear y depurar **conectores, tareas y configuraciones**.  
Te dejo **todos los endpoints útiles**, clasificados y explicados — todo lo que puedes hacer por HTTP con tu contenedor `kafka-connect`.

---

## 🌍 Base URL

Tu Debezium REST API vive en:

```
http://<host>:8083
```

> Ejemplo si estás en Docker: `http://localhost:8083`

---

## 🧭 1. Información general del cluster

|Método|Endpoint|Descripción|
|---|---|---|
|**GET**|`/`|Información básica del clúster de Kafka Connect.|
|**GET**|`/connectors`|Lista todos los conectores desplegados.|
|**GET**|`/connector-plugins`|Lista los plugins disponibles (ej: `io.debezium.connector.mysql.MySqlConnector`).|
|**GET**|`/config`|Muestra la configuración global de Kafka Connect.|

---

## ⚙️ 2. Gestión de conectores

|Método|Endpoint|Descripción|
|---|---|---|
|**POST**|`/connectors`|Crea un nuevo conector. Se envía un JSON con `"name"` y `"config"`.|
|**GET**|`/connectors/{name}`|Obtiene información general de un conector específico.|
|**DELETE**|`/connectors/{name}`|Elimina un conector.|
|**GET**|`/connectors/{name}/config`|Obtiene la configuración actual de un conector.|
|**PUT**|`/connectors/{name}/config`|Actualiza (sobrescribe) la configuración de un conector.|
|**PATCH**|`/connectors/{name}/config`|(Nuevo en algunas versiones) Actualiza parcialmente la configuración.|

---

## 🚀 3. Control de ejecución

|Método|Endpoint|Descripción|
|---|---|---|
|**PUT**|`/connectors/{name}/pause`|Pausa el conector (no procesa más eventos).|
|**PUT**|`/connectors/{name}/resume`|Reanuda un conector pausado.|
|**POST**|`/connectors/{name}/restart`|Reinicia el conector completo.|
|**POST**|`/connectors/{name}/tasks/{id}/restart`|Reinicia solo una tarea del conector.|

---

## 📊 4. Estado y diagnóstico

|Método|Endpoint|Descripción|
|---|---|---|
|**GET**|`/connectors/{name}/status`|Muestra el estado del conector y sus tareas.|
|**GET**|`/connectors/{name}/tasks`|Lista todas las tareas asociadas a ese conector.|
|**GET**|`/connectors/{name}/tasks/{id}/status`|Estado específico de una tarea (RUNNING, FAILED, etc).|
|**GET**|`/connectors/{name}/topics`|Muestra a qué tópicos produce o consume el conector.|

---

## 🧰 5. Validación y previsualización

|Método|Endpoint|Descripción|
|---|---|---|
|**PUT**|`/connector-plugins/{plugin-name}/config/validate`|Valida una configuración antes de crear el conector.|
|**POST**|`/connector-plugins/{plugin-name}/config/validate`|Igual que el anterior, depende del método soportado.|
|**POST**|`/connectors/{name}/tasks-config`|Muestra la configuración de las tareas generadas.|

---

## 🪄 6. Offsets y almacenamiento interno

> Estos endpoints no siempre están habilitados (depende de la versión de Connect), pero son útiles para depuración.

|Método|Endpoint|Descripción|
|---|---|---|
|**GET**|`/connectors/{name}/offsets`|Ver los offsets almacenados del conector.|
|**DELETE**|`/connectors/{name}/offsets`|Resetear los offsets (vuelve a procesar desde el inicio).|

---

## 🧩 7. Ejemplos prácticos

### Crear un conector

```bash
curl -X POST http://localhost:8083/connectors \
  -H "Content-Type: application/json" \
  -d '{
        "name": "mariadb-outbox-connector",
        "config": {
          "connector.class": "io.debezium.connector.mysql.MySqlConnector",
          "database.hostname": "mariadb",
          "database.port": "3306",
          ...
        }
      }'
```

### Obtener estado

```bash
curl -X GET http://localhost:8083/connectors/mariadb-outbox-connector/status | jq
```

### Pausar y reanudar

```bash
curl -X PUT http://localhost:8083/connectors/mariadb-outbox-connector/pause
curl -X PUT http://localhost:8083/connectors/mariadb-outbox-connector/resume
```

### Reiniciar

```bash
curl -X POST http://localhost:8083/connectors/mariadb-outbox-connector/restart
```

### Borrar

```bash
curl -X DELETE http://localhost:8083/connectors/mariadb-outbox-connector
```

---

## 🧠 Tip extra

Puedes inspeccionar el contenedor:

```bash
docker logs -f kafka-connect
```

Y verás eventos como:

```
[INFO ] Debezium connector started
[ERROR] Task failed ...
```

---

¿Quieres que te dé un **script bash completo** con todos los comandos `curl` listos para probar y gestionar tu Debezium (status, restart, pause, delete, update)? Así puedes administrarlo rápido desde terminal.