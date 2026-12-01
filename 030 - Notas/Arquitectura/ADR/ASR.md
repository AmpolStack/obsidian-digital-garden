---
banner: https://i.pinimg.com/1200x/9e/94/78/9e94780eb24b85222fdc2d2ac4998890.jpg
tags:
  - type/architecture
  - type/concept
status: evergreen
created: 2026-11-19
updated: 2026-11-19
---
## 1. Qué es un ASR

Un **ASR** es un requisito (funcional, de calidad o restricción) con tanto impacto en la estructura que, si cambia, obliga a cambiar la **arquitectura**, no solo el código. Se identifican para concentrar el esfuerzo donde más cuesta equivocarse: decidir por dónde empezar, mapear la relevancia relativa, elegir qué [[ADR]] proponer y justificar por qué existe cada decisión (el ASR es su "por qué").

|Requisito|¿ASR?|Por qué|
|---|---|---|
|"El botón de guardar es azul"|No|Se cambia en minutos, sin tocar la estructura|
|"Se debe poder vender sin internet y reconciliar después sin perder validez fiscal"|Sí|Condiciona servicios, mensajería, modelo de datos y despliegue|
|"Retención de datos por 10 años por cumplimiento normativo"|Sí|Violarlo implica sanciones y puede forzar cambiar de base de datos o de hosting|
|"Nombre de la clase Java que envuelve el acceso al backend"|No|Invisible para los interesados y trivial de refactorizar|

---

## 2. Relación entre ASR, AD y ADR

![[Pasted image 20261119010027.png]]

|Concepto|Qué es|Naturaleza|
|---|---|---|
|**ASR**|El requisito significativo: el problema o motivo|Vivo, se edita (con registro de cambios)|
|**AD** (Architectural Decision)|La respuesta elegida en un momento para ese motivo|Es un hecho: existe aunque no se documente|
|**[[ADR]]** (Architecture Decision Record)|Documento que registra **una** decisión|Inmutable: no se edita, se _supersede_ (ver [[ADR]])|

---

## 3. Tipos de ASR

| Tipo                                                                | Ejemplo en Epora                        | Dónde vive en arc42 |
| ------------------------------------------------------------------- | --------------------------------------- | ------------------- |
| **Atributo de calidad** (disponibilidad, seguridad, rendimiento...) | Una falla aislada no tumba la operación | §1.2 y §10          |
| **Restricción** (normativa, licencia, tecnología obligada)          | Validez fiscal según la normativa DIAN  | §2                  |
| **Funcional con impacto estructural**                               | Operar offline y reconciliar            | §1.1                |

"ASR" es una categoría **transversal** (qué tan significativo es), mientras arc42 clasifica por **tipo**. Todo requisito de calidad de arc42 §10 es _candidato_ a ASR, pero no todo ASR es un requisito de calidad.

---

## 4. Cómo identificarlos: el ASR Test (Zimmermann)

Aplica los **5+2 criterios** de [[ASR Test]]: valor/riesgo de negocio, interesado clave, nueva calidad de servicio, dependencias externas, transversalidad, novedad (FOAK) y problemas previos. Es cualitativo y rápido; el resultado se guarda en `prioridad.test` de la ficha (§6). Para ordenar lo ya filtrado, usa el utility tree de ATAM ([[ASR Test]] § Complemento).

---

## 5. Cómo se escribe: el escenario de atributo de calidad

El formato más cercano a un estándar de facto es el **Quality Attribute Scenario** del SEI:

|Parte|Pregunta|Ejemplo (offline)|
|---|---|---|
|**Fuente**|¿Quién o qué genera el estímulo?|La red del local|
|**Estímulo**|¿Qué ocurre?|Se pierde la conexión a internet|
|**Artefacto**|¿Qué parte del sistema responde?|El punto de venta y `sales-service` local|
|**Entorno**|¿En qué condiciones?|Operación normal de caja, horario comercial|
|**Respuesta**|¿Qué hace el sistema?|Registra la venta localmente y la sincroniza al volver la conexión|
|**Medida**|¿Cómo se verifica?|0 ventas perdidas, 0 duplicadas, reconciliación en menos de X minutos|

En la práctica puede simplificarse a **estímulo → entorno → respuesta → medida** si fuente y artefacto no aportan.

### Reglas de redacción

- Una medida **verificable**; si no se puede comprobar, no es un escenario.
- Un escenario por ASR: dos estímulos distintos son dos ASR.
- Describe el problema, no la solución ("usar Kafka" va en el [[ADR]]).
- Nombra el atributo con la taxonomía de [[ISO-IEC 25010]] (características y subcaracterísticas).

---

## 6. Ficha de ASR (propuesta para Epora)

Una ficha por ASR, con frontmatter consultable con Dataview:

```markdown
---
id: ASR-001
titulo: Operación offline con reconciliación
tipo: calidad            # calidad | restriccion | funcional
atributo: fiabilidad     # característica ISO/IEC 25010 (ver tabla más abajo)
subatributo: recuperabilidad  # subcaracterística ISO/IEC 25010 (opcional)
alcance: global          # global | dominio
dominio: []              # p. ej. [FEL] si alcance: dominio
prioridad:
  test: [1, 2, 3, 5, 6]  # criterios del ASR Test que cumple
  importancia: alta
  dificultad: alta
origen: [P2, P6, "§5.4.2"]
adrs: [ADR-0002, ADR-0007]
estado: activo           # propuesto | activo | cumplido | obsoleto
updated: 2026-11-19
---

# ASR-001 Operación offline con reconciliación

## Escenario
- **Fuente:** ...
- **Estímulo:** ...
- **Artefacto:** ...
- **Entorno:** ...
- **Respuesta:** ...
- **Medida:** ...

## Por qué es significativo
Criterios del ASR Test cumplidos y breve justificación.

## Decisiones que lo atienden
- [[ADR-0002]] ...
- [[ADR-0007]] ...

## Historial de cambios
| Fecha | Cambio | Motivo | ADR afectados |
|---|---|---|---|
```

**El ASR sí se edita** (es un requisito vivo), pero cada cambio se registra con fecha y motivo: un ASR que cambia puede invalidar ADR existentes.

### Diccionario de campos de la ficha

Convención de Epora; cada campo responde una pregunta concreta o permite una consulta automática.

|Campo|Qué es|Valores posibles|Para qué sirve|
|---|---|---|---|
|`id`|Identificador único y estable. **Nunca se reutiliza ni se renumera**, aunque el ASR quede obsoleto.|`ASR-NNN` (global), p. ej. `ASR-001`. De dominio: `PREFIJO-ASR-NN`, p. ej. `FEL-ASR-01`|Que ADR y arc42 lo enlacen sin ambigüedad|
|`titulo`|Nombre corto del problema, no de la solución.|Texto libre. Ej.: "Operación offline con reconciliación" (no "Usar Outbox")|Leer los índices de un vistazo|
|`tipo`|Clase de requisito.|`calidad`: atributo de calidad. `restriccion`: impuesto (norma, licencia, tecnología). `funcional`: impacto estructural|Decidir la sección de arc42 (§1.2/§10, §2 o §1.1)|
|`atributo`|**Característica de calidad principal** según [[ISO-IEC 25010]]. Un solo valor.|Una de las 8 o 9 características. Si `tipo` es `restriccion`, puede quedar vacío|Clasificar con vocabulario común y agrupar en el árbol de calidad|
|`subatributo`|**Subcaracterística** dentro del atributo (opcional).|Las de [[ISO-IEC 25010]]. Ej.: `recuperabilidad` dentro de `fiabilidad`|Distinguir ASR del mismo atributo|
|`alcance`|Hasta dónde llega el ASR.|`global`: varios dominios, vive en `docs/asr/`. `dominio`: un solo dominio, vive con su servicio|Aplicar el criterio de promoción (§8)|
|`dominio`|Códigos de dominio afectados.|Los de §5.1.1 del documento fundacional: `CORE-ACC`, `CORE-DIR`, `CORE-CAT`, `CORE-INV`, `CORE-SAL`, `CORE-PUR`, `CORE-REP`, `CORE-PLT`, `FEL`, `ACC`, `NOM`, `ANL`, `MON`, `COM`, `INT`. Vacío (`[]`) si es global|Filtrar ASR por dominio|
|`prioridad.test`|Qué criterios del [[ASR Test]] (§4) cumple.|Lista del 1 al 7. Ej.: `[1, 2, 5]`|Registrar _por qué_ es significativo|
|`prioridad.importancia`|Importancia para el negocio (eje del utility tree).|`alta`, `media`, `baja`|Ordenar qué atender primero|
|`prioridad.dificultad`|Dificultad técnica o costo de cambiarlo después (eje del utility tree).|`alta`, `media`, `baja`|Alta importancia + alta dificultad = máxima prioridad|
|`origen`|De dónde sale el requisito.|Principios (`P1`..`P9`), secciones del documento fundacional (`"§5.4.2"`), normas (`"Res. DIAN 000042"`), interesados|Justificar el ASR y detectar cuándo cambia la fuente|
|`adrs`|ADR que lo atienden.|Lista de IDs. Ej.: `[ADR-0002, ADR-0007]`|Trazabilidad ASR → [[ADR]]. Debe coincidir con sus `drivers` (ver [[Integración con ADR]])|
|`estado`|Ciclo de vida del ASR.|`propuesto`, `activo`, `cumplido`, `obsoleto` (se conserva por historia)|Saber qué ASR están en juego hoy|
|`updated`|Fecha del último cambio sustancial.|`AAAA-MM-DD`|Auditar cambios; debe coincidir con el historial|

> **`adrs` y `drivers`:** el vínculo se escribe en dos sitios. Mantén `drivers` en el ADR como fuente de verdad y genera `adrs` con Dataview o script; si va a mano, revisa que coincidan ([[Integración con ADR]] §10).

> **Prefijos de dominio:** `CORE-ACC` (cuentas/acceso) y `ACC` (contabilidad) se parecen; `ACC-ASR-01` sería ambiguo. Usa el código completo (`CORE-ACC-ASR-01`) o renombra uno de los dos.

---

## 7. Cuánto documentar

| Alcance | Dónde vive | Formato |
|---|---|---|
| Global | `docs/asr/` | Ficha de §6 |
| Dominio | Junto al servicio | Sección local, ID `PREFIJO-ASR-NN` |
| Menor | Dentro del [[ADR]] | Una línea en el contexto |

---

## 8. Promoción a ASR global

Un ASR de dominio se promueve cuando empieza a afectar a varios dominios o condiciona un [[ADR]] global. Entonces: cambia su ID a `ASR-NNN`, se mueve a `docs/asr/`, se ajustan los `adrs`/`drivers` enlazados y se registra el cambio en el historial (§6). Convención de Epora, no estándar.

**§9 y §10** (integración con [[arc42]] y con los [[ADR]]) están en [[Integración con ADR]].

---

## 9 y 10. Integración

Resumen y enlaces en [[Integración con ADR]]: §9 integración con [[arc42]] y TOGAF; §10 frontmatter y reglas de los [[ADR]]. Regla de oro: el contenido vive en un solo sitio; arc42 resume y enlaza.

---

## 11. Estructura de carpetas propuesta

```
docs/
├── README.md                        # mapa de la documentación
├── architecture/                    # arc42 (vista: enlaza, no duplica)
│   ├── 01-introduccion-y-objetivos.md
│   ├── 02-restricciones.md
│   ├── 03-contexto-y-alcance.md
│   ├── 04-estrategia-de-solucion.md
│   ├── 05-vista-de-bloques.md
│   ├── 06-vista-de-ejecucion.md
│   ├── 07-vista-de-despliegue.md
│   ├── 08-conceptos-transversales.md
│   ├── 09-decisiones.md             # índice de ADR
│   ├── 10-requisitos-de-calidad.md  # índice de ASR
│   ├── 11-riesgos-y-deuda.md
│   └── 12-glosario.md
│
├── asr/                             # registro global (transversales)
│   ├── README.md                    # índice + tabla de priorización (ASR Test)
│   ├── ASR-001-operacion-offline.md
│   ├── ASR-002-aislamiento-de-fallas.md
│   └── ASR-003-proteccion-datos-personales.md
│
├── adr/                             # una decisión = un archivo
│   ├── README.md                    # índice con estado
│   ├── 0001-database-per-service.md
│   ├── 0002-outbox-pattern.md
│   └── ...
│
├── services/                        # documentación por dominio/servicio
│   ├── billing/
│   │   ├── README.md
│   │   └── asr.md                   # FEL-ASR-01, FEL-ASR-02...
│   └── accounting/
│       └── asr.md                   # ACC-ASR-01...
│
└── foundation/
    └── togaf-fundacional.md
```

Los índices (`09`, `10`, `asr/README`, `adr/README`) se generan con Dataview o script para no mantenerlos a mano.

---

## 12. Resumen rápido

- **ASR** = requisito que, si cambia, obliga a cambiar la arquitectura. Es el _porqué_.
- **AD** = respuesta elegida. **[[ADR]]** = su registro (1 a 1, inmutable).
- **ASR ↔ ADR** es muchos a muchos y se traza en ambos sentidos ([[Integración con ADR]]).
- **Identificar**: [[ASR Test]] de 5+2 criterios (cualitativo, rápido).
- **Escribir**: escenario de calidad del SEI, medible, sin nombrar la solución.
- **Priorizar**: importancia × dificultad (utility tree).
- **Registrar**: ficha aparte + [[arc42]] como vista (§1.2, §2, §10) + ADR con `drivers`.
- **Nombrar atributos**: [[ISO-IEC 25010]]. **Dosificar y promover**: §7 y §8.
- No existe un estándar formal de registro; esta ficha es una convención de Epora.

---

## 13. Referencias

|Fuente|Qué aporta|
|---|---|
|Olaf Zimmermann, _Architectural Significance Criteria and Some Core Decisions Required_ (2020). https://www.ozimmer.ch/practices/2020/09/24/ASRTestECSADecisions.html|[[ASR Test]] de 5+2 criterios, plantilla, decisiones tempranas|
|Bass, Clements, Kazman, _Software Architecture in Practice_ (SEI)|Quality Attribute Scenarios, utility tree, ATAM, QAW|
|arc42 (docs.arc42.org) y quality.arc42.org|Estructura de §1.2, §2, §9, §10; modelo de calidad con ejemplos|
|ISO/IEC 25010|Taxonomía de atributos de calidad ([[ISO-IEC 25010]])|
|ISO/IEC/IEEE 29148|Buenas prácticas de redacción de requisitos|
|ISO/IEC/IEEE 42010|Interesados y preocupaciones en la descripción de arquitectura|
|Michael Nygard, _Documenting Architecture Decisions_|Origen del formato [[ADR]] y su inmutabilidad|
|TOGAF: Architecture Requirements Specification|Entregable donde se absorben los requisitos significativos|

> Verifica los enlaces y los nombres exactos de la norma [[ISO-IEC 25010]] contra la fuente oficial antes de fijarlos en la documentación.
