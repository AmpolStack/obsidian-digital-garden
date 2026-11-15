---
status: seed
tags:
  - type/concept
created: 2026-08-15
updated: 2026-08-20
---

- [[#Ciclo de vida|Ciclo de vida]]
- [[#Formato de un ADR|Formato de un ADR]]
- [[#Estructura de un ADR|Estructura de un ADR]]
- [[#Referencias|Referencias]]

Un **Architecture Decision Record**, **Registro de decisiones arquitectónicas** o **ADR** es registro que explica el contexto de un problema técnico o arquitectónico junto con las soluciones propuestas e implementadas por parte de un equipo de desarrollo.

Ello con la finalidad de proporcionar un historial para recordar el **"por qué"** se hizo algo de cierta manera o para funcionar como un punto de partida para nuevos ingresados en el equipo.

---
## Ciclo de vida
En los [[ADR]] se mantiene un marco de trabajo, el cual impulsa la inmutabilidad de los registros, es decir, los registros no se pueden eliminar o actualizar, si se quiere reemplazar se debe crear un registro nuevo y almacenar los anteriores.
- **PROPOSED**
- **ACCEPTED**
- **REJECTED**
- **SUPERSEDED**
- **DEPRECATED**

Estos valores se guardan en la propiedad `status` del frontmatter, la misma que usa el resto del vault (ver [[Convenciones]] § 8.1). En este vault, cada ADR es una nota en `030 - Notas/Arquitectura/ADRs/` con el tag `type/adr`.
 
---
## Formato de un ADR
Se sostienen multiples formatos, como **Nygard ADR** o **Y-Statement**, sin embargo el usado más ampliamente es ***Markdown ARD*** **(MARD)**

## Estructura de un ADR
La estructura usual es la siguiente:
- **Título**: Describe la decisión en forma imperativa
- **Contexto**: El problema que estamos resolviendo
- **Opciones**: Las alternativas que evaluamos
- **Decisión**: Lo que elegimos y por qué
- **Consecuencias**: Impacto positivo y negativo
- **Estado**: `proposed`, `accepted`, `rejected`, `superseded`, `deprecated` (se guarda en la propiedad `status` del frontmatter)

---
## Referencias
- https://docs.aws.amazon.com/es_es/prescriptive-guidance/latest/architectural-decision-records/adr-process.html
- https://github.com/architecture-decision-record/architecture-decision-record
- https://medium.com/all-you-need-is-clean-code/adr-la-memoria-arquitect%C3%B3nica-que-tu-ia-necesita-ed1d350bf73d
