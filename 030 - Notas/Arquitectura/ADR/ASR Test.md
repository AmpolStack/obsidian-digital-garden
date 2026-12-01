---
status: evergreen
tags: [type/reference, type/architecture]
created: 2026-11-19
updated: 2026-11-19
banner: https://i.pinimg.com/1200x/9e/94/78/9e94780eb24b85222fdc2d2ac4998890.jpg
---
Parte de la [[ASR|Guía de ASR]] (§4). Zimmermann propone un test de **5+2 criterios** para decidir si un requisito —o un elemento de diseño o una decisión pendiente— es arquitectónicamente significativo.

|#|Criterio|Pregunta que plantea|
|---|---|---|
|1|**Valor o riesgo de negocio**|¿Está ligado a un beneficio o riesgo alto (relación beneficio/costo)?|
|2|**Preocupación de un interesado clave**|¿Le importa especialmente a alguien relevante, como el patrocinador o un auditor?|
|3|**Calidad de servicio nueva**|¿Exige características de ejecución que se desvían sustancialmente de lo que la arquitectura ya satisface?|
|4|**Dependencias externas**|¿Introduce dependencias externas impredecibles, poco fiables o no controlables?|
|5|**Transversalidad**|¿Afecta a varias partes del sistema y sus interacciones, o a todo el sistema?|
|6|**Novedad para el equipo (FOAK)**|¿Es algo que el equipo nunca ha construido antes?|
|7|**Problemas en el pasado**|¿Causó crisis, sobrecostos o insatisfacción en un proyecto anterior similar?|

**Notas de uso:**

- Los criterios 1-5 son más objetivos; el 6 y el 7 dependen del contexto del equipo. El orden **no implica peso** (el 1 no pesa más que el 7).
- Es cualitativo y rápido: vuelve explícito el conocimiento tácito ("lo peor primero"), no es una herramienta cuantitativa. Si no hay acuerdo, márcalo como abierto y sigue.
- Un criterio puede cumplirse varias veces en un solo requisito (p. ej. dos APIs nuevas = criterio 4 dos veces).
- Las dependencias (criterio 4) pueden ser de compilación, ejecución u organizativas (aprobaciones, entregas); si se desconocen, pregunta o haz un prototipo.

### Plantilla de evaluación

![[Pasted image 20261119010453.png]]

| Asunto | Valor/Riesgo | Interesado clave | Nueva QoS | Dep. externa | Transversal | FOAK      | Problema previo | Puntuación          |
| ------ | ------------ | ---------------- | --------- | ------------ | ----------- | --------- | --------------- | ------------------- |
| ...    | Y / N /?     | Y / N / ?        | Y / N / ? | Y / N / ?    | Y / N / ?   | Y / N / ? | Y / N / ?       | alta / media / baja |

Los valores pueden ser `Y`, `N`, `?` (desconocido) o una escala `H`, `M`, `L`, `n/a`.

### Ejemplo aplicado a Epora

|Requisito|Criterios|Puntuación|Razón|
|---|---|---|---|
|Operar offline y reconciliar sin pérdida de validez fiscal|1, 2 (DIAN), 3, 5, 6|**Alta**|Riesgo de negocio y normativo; condiciona toda la comunicación entre servicios; novedoso para el equipo|
|Cifrado de datos personales con búsqueda (índice HMAC)|1, 2, 5, 6|**Alta**|Cumplimiento (Ley 1581, RGPD); afecta el modelo de datos de varios servicios|
|Integración con la DIAN|2, 4|**Alta**|Dependencia externa no controlable, con interesado regulador|
|Automatización del pipeline de despliegue|5|**Baja-media**|Preocupación del equipo, no de interesados externos|
|Nombre de una clase interna|ninguno|**Baja**|Cambio trivial, invisible externamente|

_(Puntuaciones ilustrativas; validar con el equipo.)_

### Complemento: el Utility Tree (ATAM)

Cuando ya tienes escenarios de calidad, el **utility tree** de ATAM (SEI) los organiza como atributo de calidad ([[ISO-IEC 25010]]) → refinamiento → escenario, y califica cada uno por **importancia para el negocio** y **dificultad técnica** (alta / media / baja); primero los alta-alta. El test filtra *qué* es significativo; el utility tree ordena *lo ya filtrado*.

Ver también: [[ASR]] · [[ISO-IEC 25010]] · [[Mapa ASR y ADR]]
