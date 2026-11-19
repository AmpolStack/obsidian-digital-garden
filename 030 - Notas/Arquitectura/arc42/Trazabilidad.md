---
banner: https://i.pinimg.com/1200x/9e/94/78/9e94780eb24b85222fdc2d2ac4998890.jpg
tags:
  - type/reference
  - type/architecture
status: evergreen
created: "2026-11-18"
updated: "2026-11-18"
---
Hace referencia a la técnica de modularización de conceptos centrales basada en tags o IDs, en el contexto de [[arc42]], esta se aplica generalmente a las secciones [[Requisitos de calidad]], [[Decisiones de arquitectura]] u en puntos específicos como la definición de objetivos y demás, de la siguiente forma:

| ID     | Concepto                     |
| ------ | ---------------------------- |
| `ID-1` | `<Descripción del concepto>` |
O en un archivo con el nombre puntual del concepto.

---
## Porqué se hace?
Esta técnica no es necesariamente un estándar, y muchos argumentan que su utilidad ya está cubierta por los enlaces nativos de aplicaciones en *Docusaurus*, *VitePress*, *Astro Starlight*, *Obsidian*, o etiqueta `link` que ya permiten relacionar otros archivos o secciones específicas de texto en documentos.

Y tienen razón, sin embargo, el uso de la trazabilidad no es únicamente para enlazar, también otorga las siguiente ventajas:
- Permite entender la relación o naturaleza del documento enlazado sin necesidad de abrirlo.
- Es compatible con formatos fuera de la web (físicos, impresos, imágenes...etc)
- Compatible con estándares y marcos de trabajo de arquitectura empresarial.

---
## Formato
Normalmente el ID está compuesto por 2 secciones, y resuelto de la siguiente manera:
`<Inicial representativa de la categoría> - <UUID o número único de registro>`

**Ejemplos:**
- **Requisitos de calidad:** `Q-1`, `Q-2`, `Q-2409`
- **ADR:** `ADR-930294`, `ADR-001`, `ADR-1048I0`

---
## Cuando no usar
Hay practicas en las cuales se utiliza este recurso en exceso, y en esos momentos se visualizan los inconvenientes con los mismos, el `ID` de trazabilidad es claro, sin embargo a veces no es lo suficientemente claro, como por ejemplo en los [[Conceptos transversales]], donde al ser muchos, y ser suficientemente claros desde su titulo, se suele hacer referencia directa a ellos.

El uso de la trazabilidad o `IDs` está reducido a escenarios en los cuales un concepto tiene alto impacto en el producto o software, y requiere ser ampliamente recordado, como en el ejemplo de los [[Requisitos de calidad]] y [[Decisiones de arquitectura]] los cuales son motivos que se desarrollan a lo largo de la documentación en [[arc42]] y requieren ser resumidos y referenciados con regularidad.

---

## Síntesis
El *ID* se justifica cuando hay muchos elementos cortos que se referencian desde varios sitios, y el título es suficiente cuando el nombre ya dice lo que es.

| Elemento             | Cómo referenciarlo                        | Por qué                                                                                                                            |
| -------------------- | ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| ADR                  | Archivo propio, con número (``ADR-7``)    | Contenido largo, ya es una convención y el número da el orden histórico.                                                           |
| Requisito de calidad | ID (``Q-1``) con enlace a su fila o ancla | Son muchos, muy cortos y se citan desde otras secciones. Un archivo por cada uno sería excesivo.                                   |
| Concepto transversal | Enlace con el título del concepto         | Son pocos y el nombre es descriptivo («Registro estructurado» se entiende sin abrirlo). Un ID solo añadiría un paso de traducción. |
