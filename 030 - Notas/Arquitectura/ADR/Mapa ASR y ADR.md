---
status: seed
tags:
  - type/reference
  - type/architecture
created: 2026-11-19
updated: 2026-11-19
banner: |
  https://i.pinimg.com/1200x/9e/94/78/9e94780eb24b85222fdc2d2ac4998890.jpg
---
# Mapa ASR y ADR

| Documento               | Para qué sirve                                                                  | Cuándo leerlo                                       |
| ----------------------- | ------------------------------------------------------------------------------- | --------------------------------------------------- |
| [[ASR]]                 | Guía central: qué es un ASR, cómo escribirlo, su ficha, dosificación y registro | Al empezar a trabajar requisitos significativos     |
| [[ASR Test]]            | Filtro de 5+2 criterios para decidir si algo es significativo                   | Cuando dudas de si un requisito es ASR              |
| [[ISO-IEC 25010]]       | Vocabulario cerrado de atributos y subatributos de calidad                      | Al rellenar `atributo` / `subatributo` de una ficha |
| [[ADR]]                 | Concepto, ciclo de vida y estructura de un registro de decisión                 | Al escribir o revisar un ADR                        |
| [[Integración con ADR]] | Secciones 9-10 de la guía: arc42, TOGAF y esquema de campos del ADR             | Al conectar ASR con arc42 y con los ADR             |

## Flujo de trabajo

1. **[[ASR Test]]** decide si el requisito es significativo → nace un **[[ASR]]**.
2. **[[ISO-IEC 25010]]** nombra su atributo de calidad (ficha del ASR, §6).
3. Ese ASR se convierte en `drivers` de un **[[ADR]]** (esquema en [[Integración con ADR]]).
4. **[[arc42]]** resume y enlaza; no duplica ([[Integración con ADR]] §9).

## Convención de enlaces

- Todo ASR cita sus ADR en `adrs`; todo ADR cita sus ASR en `drivers`. **`drivers` es la fuente de verdad** ([[Integración con ADR]] §10).
- Los ADR son inmutables; los ASR sí se editan, con historial ([[ADR]] y [[ASR]] §6).
- El estado de las notas usa la propiedad `status` del vault ([[Convenciones]] § 8.1).
