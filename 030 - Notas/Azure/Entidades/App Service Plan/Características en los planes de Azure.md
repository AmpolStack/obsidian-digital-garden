---
status: seed
tags:
  - stack/infra
  - type/concept
created: 2026-02-28
updated: 2026-04-06
---

[[App Service Plan en Azure]] expone unas capacidades especificas y relativas en cada plan, existen muchos planes, sin embargo de acuerdo a la región, tipo de servicio y *SO* existente, relaciona una cantidad definida de planes.

Sin embargo, lo importante de ello no es saberse todos los planes, lo importante es saber identificar cuando conviene más un plan que otro, y para ello se necesita de saber leer y identificar todas y cada una de las características de los planes

Estas se dividen en:
- Características en visión del *hardware*
- Características en visión de las *feature*

## Características en visión del *hardware*
Son las capacidades de la calidad bruta de las *VM* que provee Azure, estas son las siguientes:

#### **ACU / vCPU

| Campo              | Detalle                                                        |
| ------------------ | -------------------------------------------------------------- |
| **Qué es**         | Medida de potencia de cómputo (ACU) y núcleos virtuales (vCPU) |
| **Qué hace**       | Determina cuánta CPU tiene **cada instancia**                  |
| **Valores**        | 1 vCPU, 2 vCPU, 4 vCPU, etc (depende del plan)                 |
| **Impacta en**     | Throughput, latencia, startup, cold start                      |
| **Cuándo importa** | APIs, cargas concurrentes, procesos CPU-bound                  |
| **Nota clave**     | ACU es relativo → piensa siempre en **vCPU**                   |

---

 #### **Memory (GB)**

| Campo                 | Detalle                                        |
| --------------------- | ---------------------------------------------- |
| **Qué es**            | RAM disponible por instancia                   |
| **Qué hace**          | Permite cargar framework, dependencias y cache |
| **Valores**           | 1.75 GB, 3.5 GB, 7 GB, etc                     |
| **Impacta en**        | Estabilidad, GC, cold start                    |
| **Problemas típicos** | Reinicios silenciosos, freezes                 |
| **Nota clave**        | Falta de RAM es más común que falta de CPU     |

---

#### **Remote Storage (GB)**

| Campo                           | Detalle                                       |
| ------------------------------- | --------------------------------------------- |
| **Qué es**                      | Almacenamiento persistente montado en `/home` |
| **Qué hace**                    | Guarda archivos entre reinicios               |
| **Valores**                     | 5 GB → 250+ GB                                |
| **Persistencia**                | Sí                                            |
| **Compartido entre instancias** | Sí                                            |
| **Uso recomendado**             | Logs temporales, uploads                      |
| **Anti-pattern**                | Usarlo como DB o cache                        |

---

#### **Scale (Instances)**

| Campo          | Detalle                           |
| -------------- | --------------------------------- |
| **Qué es**     | Número de instancias concurrentes |
| **Qué hace**   | Permite **scale out**             |
| **Valores**    | 1 → N (según plan)                |
| **Impacta en** | Alta disponibilidad, throughput   |
| **Requisito**  | App **stateless**                 |
| **Nota clave** | Slots comparten las instancias    |

---

#### **SLA**

| Campo            | Detalle                        |
| ---------------- | ------------------------------ |
| **Qué es**       | Garantía contractual de uptime |
| **Qué hace**     | Define disponibilidad mínima   |
| **Valores**      | 99.95%, 99.99%                 |
| **Condición**    | 2+ instancias                  |
| **No garantiza** | Performance                    |
| **Nota clave**   | Es legal, no técnica           |

---

## Características en visión de las *feature*
Son las capacidades operativas que pueden o no tener según el plan, y son las siguientes:

#### **Auto Scale**

| Modo                | Qué significa     | Qué hace                 | Cuándo usar          |
| ------------------- | ----------------- | ------------------------ | -------------------- |
| **Manual**          | Instancias fijas  | No escala                | Cargas predecibles   |
| **Rules**           | Reglas explícitas | Escala por CPU, requests | Tráfico variable     |
| **Elastic**         | Escala dinámica   | Azure decide             | Cargas impredecibles |
| **Rules + Elastic** | Híbrido           | Control + elasticidad    | Producción madura    |

📌 Ejemplos de reglas:

- CPU > 70% por 10 min → +1 instancia
    
- Requests > 1000/min → +1 instancia
    

⚠️ Escalado **no es inmediato** (minutos)

---

#### **Custom Domain**

| Campo                   | Detalle          |
| ----------------------- | ---------------- |
| **Qué es**              | Dominio propio   |
| **Qué hace**            | Branding + HTTPS |
| **Valores**             | CNAME, A Record  |
| **Incluye**             | Certificados     |
| **Obligatorio en prod** | Sí               |

---

#### **Daily Backups**

| Campo          | Detalle           |
| -------------- | ----------------- |
| **Qué es**     | Backup automático |
| **Qué guarda** | Config + `/home`  |
| **Frecuencia** | Diaria            |
| **No guarda**  | DB externas       |
| **Uso real**   | Último recurso    |

---

#### **Staging Slots**

| Campo          | Detalle              |
| -------------- | -------------------- |
| **Qué es**     | Ambientes paralelos  |
| **Qué hace**   | Blue/Green, rollback |
| **Valores**    | prod, staging, qa    |
| **Incluye**    | Swap, preview        |
| **Nota clave** | Slots ≠ instancias   |

---

#### **Zone Redundant**

| Campo           | Detalle                       |
| --------------- | ----------------------------- |
| **Qué es**      | Instancias en zonas distintas |
| **Qué hace**    | Protege de fallos físicos     |
| **Planes**      | Premium / Isolated            |
| **Cuándo usar** | Sistemas críticos             |

---

#### **VNet Integration**

|Campo|Detalle|
|---|---|
|**Qué es**|Conexión a red privada|
|**Qué hace**|Acceso a DB internas|
|**Tipos**|Regional / Gateway|
|**Uso común**|Seguridad, microservicios|

---

#### **Single Tenant System**

| Campo           | Detalle                  |
| --------------- | ------------------------ |
| **Qué es**      | Hardware dedicado        |
| **Qué hace**    | Aislamiento total        |
| **Planes**      | Isolated                 |
| **Cuándo usar** | Compliance, alto tráfico |
| **Costo**       | Alto                     |

---

## RESUMEN EJECUTIVO

| Necesitas           | Requiere         |
| ------------------- | ---------------- |
| Alta disponibilidad | Scale out + SLA  |
| Zero downtime       | Slots            |
| Escalar automático  | Auto Scale       |
| Seguridad           | VNet Integration |
| Performance estable | Single Tenant    |
