---
status: evergreen
tags: [type/reference, type/architecture]
created: 2026-11-16
updated: 2026-11-16
banner: https://i.pinimg.com/1200x/9e/94/78/9e94780eb24b85222fdc2d2ac4998890.jpg
---
La vista de tiempo de ejecución describe el comportamiento concreto y las interacciones de los componentes básicos del sistema en forma de escenarios de las siguientes áreas:

- Casos de uso o características importantes: ¿cómo los ejecutan los bloques de construcción?
- interacciones en interfaces externas críticas: ¿cómo cooperan los componentes básicos con los usuarios y los sistemas vecinos?
- Operación y administración: lanzamiento, puesta en marcha, parada
- Escenarios de error y excepción

> El criterio principal para la elección de posibles escenarios (secuencias, flujos de trabajo) es su _relevancia arquitectónica_. No es importante describir una gran cantidad de escenarios. Más bien deberías documentar una selección representativa.

---
## Motivación

Debe comprender cómo (las instancias de) los componentes básicos de su sistema realizan su trabajo y se comunican en tiempo de ejecución. Capturará principalmente escenarios en su documentación para comunicar su arquitectura a las partes interesadas que están menos dispuestas o son menos capaces de leer y comprender los modelos estáticos (vista de bloques de construcción, vista de implementación).

---
## Forma

Hay muchas notaciones para describir escenarios, por ejemplo:

- lista numerada de pasos (en lenguaje natural)
- diagramas de actividad o diagramas de flujo
- diagramas de secuencia
- BPMN o EPC (cadenas de procesos de eventos)
- máquinas estatales
- ...

---
## Ejemplo: 

**Verificador de cordura HTML**
#### 6.1 Ejecutar todas las comprobaciones[](https://docs.arc42.org/examples/runtime-1/#61-execute-all-checks)

Un escenario típico dentro de HtmlSC es la ejecución de todos _los_ algoritmos de verificación disponibles en un conjunto de páginas HTML.
![[Pasted image 20261116235944.png]]

**Explicación:**

1. El usuario o la compilación llaman`htmlSanityCheck` al objetivo de compilación.
2. Llamadas de Gradle (desde dentro de la compilación) `sanityCheckHtml`.
3. HSC configura archivos de entrada y directorio de salida
4. HSC crea una`AllChecksRunner` instancia.
5. obtiene todos los archivos configurados `allFiles`.
6. (planificado) obtener todas las clases de Checker disponibles según las anotaciones.
7. realizar las comprobaciones, recogiendo los resultados.

#### 6.2 Informar los resultados de la verificación[](https://docs.arc42.org/examples/runtime-1/#62-report-checking-results)

[![Diagrama de secuencia: Informe de resultados](https://docs.arc42.org/assets/images/examples/htmlsc/6-2-1-report-results.png)](https://docs.arc42.org/assets/images/examples/htmlsc/6-2-1-report-results.png)

La presentación de informes se realiza en la jerarquía natural de resultados (consulte el concepto correspondiente en la sección 8.2.1 para obtener un informe de ejemplo).

1. per “run” (`PerRunResults`): fecha/hora de esta ejecución, archivos verificados, información de configuración, resumen de resultados
2. por “página” (`SinglePageResults`):
3. Crear un encabezado de resultado de página con un resumen del nombre de la página y los resultados
4. Para cada verificación realizada en esta página, cree una sección con `SingleCheckResults`
5. por “verificación única en esta página” informe los resultados de esta verificación en particular

> Si se quiere documentar más a fondo en módulos en particular seguramente se debe tomar en cuenta lo explicado en [[Vista de bloques de construcción#Sobre la iteración]].


