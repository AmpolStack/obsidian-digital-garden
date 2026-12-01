---
banner: https://i.pinimg.com/1200x/9e/94/78/9e94780eb24b85222fdc2d2ac4998890.jpg
tags:
  - type/reference
  - type/architecture
status: evergreen
created: 2026-11-19
updated: 2026-11-19
---
Secciones 9 y 10 de la [[ASR|Guía de ASR]]. Conectan el registro de [[ASR]] con [[arc42]] y con los [[ADR]]. Índice: [[Mapa ASR y ADR]]
## 9. Integración con arc42

[[arc42]] no tiene una sección llamada "ASR": se usa como **vista** sobre el registro, sin duplicar contenido.

|Sección arc42|Qué contiene respecto a los ASR|
|---|---|
|**§1.1 Requisitos y visión**|Requisitos funcionales con impacto estructural (enlaces a sus fichas)|
|**§1.2 Metas de calidad**|Los 3-5 ASR de calidad más importantes, con enlace|
|**§2 Restricciones**|ASR de tipo restricción (normativa, licencia, tecnología), con enlace|
|**§4 Estrategia de solución**|Cómo las decisiones principales responden a los ASR más relevantes|
|**§9 Decisiones**|Índice de [[ADR]], con la columna _drivers_ (qué ASR atiende cada uno)|
|**§10 Requisitos de calidad**|Índice del registro de ASR (árbol de calidad) y enlaces a las fichas; escenarios de uso, cambio y fallo|
|**§11 Riesgos y deuda**|ASR con cumplimiento incompleto o decisiones pendientes|

**Regla de oro:** el contenido vive en **un solo sitio**. El escenario completo está en la ficha ([[ASR]] §6); arc42 resume y enlaza. Si duplicas, una copia se desactualiza.

### Relación con TOGAF

En TOGAF los ASR no son un entregable propio: se absorben en la **Architecture Requirements Specification** (fases A-D; cambios en la fase H). En el documento fundacional de Epora, la §9 queda como resumen que apunta al registro de [[ASR]].

---

## 10. Integración con los ADR

### Frontmatter del ADR

```markdown
---
id: ADR-0002
titulo: Outbox Pattern para entrega fiable de eventos
status: accepted         # proposed | accepted | rejected | superseded | deprecated
fecha: 2026-11-19
drivers: [ASR-001, FEL-ASR-01]
supersedes: []
superseded_by: []
---
```

`status` es la misma propiedad del vault ([[Convenciones]] § 8.1); no se crea `estado`. El formato general del registro está en [[ADR]].

### Diccionario de campos del ADR

|Campo|Qué es|Valores posibles|Para qué sirve|
|---|---|---|---|
|`id`|Identificador único y permanente.|`ADR-NNNN`, p. ej. `ADR-0002`. Nunca se reutiliza|Enlazar desde [[ASR]], arc42 y otros [[ADR]]|
|`titulo`|La decisión en una frase.|Texto libre. Ej.: "Outbox Pattern para entrega fiable de eventos"|Leer el índice de decisiones|
|`status`|Punto del ciclo de la decisión.|`proposed`: en discusión. `accepted`: vigente. `rejected`: evaluada y descartada (se conserva). `deprecated`: ya no aplica y nada la reemplaza. `superseded`: reemplazada por otro ADR|Saber qué decisiones están en vigor|
|`fecha`|Cuándo se tomó la decisión.|`AAAA-MM-DD`|Reconstruir la cronología|
|`drivers`|Qué motivó la decisión.|IDs de [[ASR]] (globales o de dominio); también restricciones o principios que no lleguen a ser ASR|Trazabilidad ADR → ASR. Es la **fuente de verdad** del vínculo|
|`supersedes`|ADR que este reemplaza.|Lista de IDs. Vacía `[]` si es la primera decisión sobre el tema|Reconstruir la cadena de decisiones|
|`superseded_by`|ADR que reemplazan a este.|Lista de IDs. Se rellena **solo** al pasar a `superseded`; es la única edición permitida a un ADR cerrado|Saber a dónde ir cuando una decisión ya no vale|

### Reglas

1. El ADR cita sus ASR en `drivers` y en la sección de contexto ([[ADR]]).
2. La ficha del ASR lista sus ADR en `adrs` ([[ASR]] §6); en Obsidian los _backlinks_ dan esta vista casi gratis.
3. El ADR **no se edita**: si la decisión cambia, se escribe uno nuevo que dice "supersede a ADR-XXXX" y el anterior pasa a `superseded`.
4. Si un ASR cambia de forma sustancial, se revisan sus ADR y el resultado se registra en el historial de la ficha ([[ASR]] §6).
5. Si ya tienes ADR con otra numeración, **no los renumeres**: añade `drivers` poco a poco, empezando por los de mayor impacto.
6. Los atributos de calidad que motivan la decisión se nombran con [[ISO-IEC 25010]].

Ver también: [[ASR]] · [[ASR Test]] · [[ISO-IEC 25010]] · [[ADR]] · [[Mapa ASR y ADR]] · [[arc42]]
