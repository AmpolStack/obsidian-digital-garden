---
status: seed
tags:
  - type/concept
created: 2026-08-15
updated: 2026-08-20
banner: |
  https://i.pinimg.com/1200x/9e/94/78/9e94780eb24b85222fdc2d2ac4998890.jpg
---

- [[#Ciclo de vida|Ciclo de vida]]
- [[#Formato y estructura|Formato y estructura]]
- [[#Relación con ASR e ISO/IEC 25010|Relación con ASR e ISO/IEC 25010]]
- [[#Referencias|Referencias]]

Un **ADR** (*Architecture Decision Record*) registra el contexto, las opciones y la decisión tomada ante un problema técnico, para conservar el **"por qué"** y servir de punto de partida a quien se incorpora al equipo. Índice de la carpeta: [[Mapa ASR y ADR]].

---
## Ciclo de vida
Los registros son inmutables: no se editan ni se eliminan. Si la decisión cambia, se crea uno nuevo que *supersede* al anterior.

- **PROPOSED** → **ACCEPTED** → **SUPERSEDED** / **DEPRECATED**; **REJECTED** se conserva como registro.

El estado vive en la propiedad `status` del frontmatter, la misma del vault ([[Convenciones]] § 8.1). Cada ADR es una nota en `030 - Notas/Arquitectura/ADR/` con el tag `type/adr`. El esquema de campos (`drivers`, `supersedes`, `superseded_by`) está en [[Integración con ADR]].

---
## Formato y estructura
El formato más extendido es **MARD** (*Markdown ADR*); existen también Nygard e Y-Statement.

| Parte | Contenido |
|---|---|
| Título | La decisión, en imperativo |
| Contexto | El problema que se resuelve; cita sus [[ASR]] |
| Opciones | Alternativas evaluadas |
| Decisión | La elegida y por qué |
| Consecuencias | Impacto positivo y negativo |
| Estado | `proposed`, `accepted`, `rejected`, `superseded`, `deprecated` (`status` del frontmatter) |

---
## Relación con ASR e ISO/IEC 25010
- **[[ASR]]** es el *porqué*: el requisito significativo que dispara la decisión; se enlaza en `drivers` (ver [[Integración con ADR]]).
- **[[ASR Test]]** filtra si ese requisito es significativo.
- **[[ISO-IEC 25010]]** da el vocabulario para nombrar los atributos de calidad que protege la decisión.

---
## Referencias
- https://docs.aws.amazon.com/es_es/prescriptive-guidance/latest/architectural-decision-records/adr-process.html
- https://github.com/architecture-decision-record/architecture-decision-record
- https://medium.com/all-you-need-is-clean-code/adr-la-memoria-arquitect%C3%B3nica-que-tu-ia-necesita-ed1d350bf73d
