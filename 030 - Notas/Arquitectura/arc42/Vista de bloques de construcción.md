---
status: evergreen
tags: [type/reference, type/architecture]
created: 2026-11-15
updated: 2026-11-15
banner: https://i.pinimg.com/1200x/9e/94/78/9e94780eb24b85222fdc2d2ac4998890.jpg
---
Ahora, a diferencia de en [[Estrategia de solución]] en donde se explicaba **qué** soluciones se iban a efectuar, en esta sección se tratarán el **cómo** se van a relacionar estas soluciones entre sí para cumplir los objetivos previamente establecidos.

Este acercamiento normalmente se lleva a cabo haciendo uso de gráficas y texto que aborde explicaciones que no puedan darse en las gráficas. 

Si bien [[arc42]] recomienda usar su [[Modelo de cajas negras y cajas blancas]] este es perfectamente compatible con el  [[modelo C4]] u otros estándares, siempre y cuando sea en búsqueda de graficar claramente el contenido.

En el, se tratarán componentes como:  (módulos, componentes, subsistemas, clases, interfaces, paquetes, bibliotecas, marcos, capas, particiones, niveles, funciones, macros, operaciones, estructuras de datos, …) así como sus dependencias (relaciones, asociaciones, …).

## Sobre la iteración

En [[arc42]] no se especifica qué hacer cuando un sistema requiere de documentar más fuertemente un módulo interno, sin embargo tampoco desaconseja nada. En la realidad no es que se efectúe mucho esta practica, pero para proyectos donde es necesario documentar hasta lo más pequeño, es una practica usual replicar la estructura de [[arc42]] dentro de una subcarpeta, de un nombre por ejemplo `/services`, y esto lo nombro aquí porque es justamente este documento donde se elabora la indexación a esos servicios.

En esos casos, se elabora la vista de bloques hasta los niveles *C1 y C2*, para elaborar los *C3* y *C4* dentro de esas iteraciones.

De forma que se vería la estructura del siguiente tipo:
```
├── 01_introduction_and_goals.md
├── 02_architecture_constraints.md
├── 03_context_and_scope.md
├── 04_solution_strategy.md          # C1
├── 05_building_block_view.md        # C2 (suele incluirse el C1 tambien) y entrada a los servicios
├── 06_runtime_view.md
├── 07_deployment_view.md
├── 08_crosscutting_concepts.md
├── 09_architecture_decisions.md     # índice de ADRs globales y locales
├── 10_quality_requirements.md
├── 11_risks_and_technical_debt.md
├── 12_glossary.md
└── services/
    └── <nombre-del-servicio>/
        ├── README.md                # portada: ficha, C3, C4, secciones, ADRs
        ├── 01_introduction_and_goals.md
        ├── …
        ├── 12_glossary.md
        ├── adr/                     # ADRs locales (MADR 3.0)
        └── diagrams/                # opcional: diagramas propios
```
