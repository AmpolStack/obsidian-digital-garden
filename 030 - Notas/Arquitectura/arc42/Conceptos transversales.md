---
status: evergreen
tags: [type/reference, type/architecture]
created: 2026-11-17
updated: 2026-11-18
banner: https://i.pinimg.com/1200x/9e/94/78/9e94780eb24b85222fdc2d2ac4998890.jpg
---
Esta sección describe conceptos transversales (prácticas, patrones, regulaciones o ideas de soluciones). Estos conceptos suelen estar relacionados con múltiples componentes básicos. Pueden incluir muchos temas diferentes, como los que se muestran en el siguiente diagrama:


![[Pasted image 20261118150135.png]]

> No se recomienda cubrir todos los temas del diagrama, solo lo que es crucial y realmente necesario para con el proyecto o producto.
## Antecedentes
Dentro de las labores documentales es muy común los casos en los que hay que repetir conceptos en diferentes documentos o explicar conceptos los cuales requieren de haberse explicado conceptos anteriores al mismo. Con la finalidad de solucionar esos inconvenientes se recomienda incluirles dentro de esa sección y desarrollarlos de una forma centralizada.
## Estructura de esta sección
Elija solo los temas más necesarios para su sistema y asigne a cada uno un encabezado de nivel 2 en esta sección (por ejemplo: 8.1, 8.2 etc.).

## Forma
La forma se puede variar:
- Documentos conceptuales con cualquier tipo de estructura
- Implementaciones de ejemplo، especialmente para conceptos técnicos
- Extractos o escenarios de modelos transversales que utilizan notaciones de las vistas de arquitectura

## Sobre los ADR
En esta sección no van nunca incluidos los [[ADR]], para eso existe otra sección dentro de [[arc42]]. En su lugar, debería tomar esta sección para explicar los conceptos desarrollados en los [[ADR]] en lugar de explicarlos dentro del propio documento.

## Ejemplos:
1. Comprobador de cordura HTML (dominio + URI): https://docs.arc42.org/examples/concept-htmlsc-1/
2. Modelo de entidad de dominio `TrafficPursuitUnit`: https://docs.arc42.org/examples/concept-tpu-1/