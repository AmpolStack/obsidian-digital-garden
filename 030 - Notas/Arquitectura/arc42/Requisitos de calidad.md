---
banner: https://i.pinimg.com/1200x/9e/94/78/9e94780eb24b85222fdc2d2ac4998890.jpg
tags:
  - type/reference
  - type/architecture
status: evergreen
created: "2026-11-18"
updated: "2026-11-18"
---
Esta sección contiene todos los requisitos de calidad relevantes.

Los más importantes ([[Requisitos de calidad obligatorios]]) de estos requisitos ya se han descrito en la sección [[Introducción y objetivos#1.2 Objetivos de calidad]], por lo que sólo se debe hacer referencia a ellos aquí. En esta sección también debes capturar los requisitos de calidad con menor importancia ([[Requisitos de calidad nice-to-have]]), lo que no creará altos riesgos cuando no se cumplan por completo (pero podría ser _bueno tenerlos_).

## Sobre [[Q42]]
No es para nada obligatoria su implementación, y en realidad, casi nadie la utiliza, o si la utilizan lo hacen parcialmente, pero desde la documentación la extienden como una herramienta ideal al menos para la distribución del contenido.

Lo que es más usual dentro de las documentaciones es la inclusión de los `tags` de categoría, y el uso bibliográfico de los estándares que expone.

---
## Secciones
Normalmente esta se secciona en 2 puntos fundamentales:
### 1. Descripción de requisitos de calidad
Aquí básicamente se lleva a cabo la descripción de cada requisito, se plantea desde
### 2. Escenarios de calidad
Los escenarios de calidad concretan los requisitos de calidad y permiten decidir si se cumplen (en el sentido de criterios de aceptación). Asegúrese de que sus escenarios sean específicos y mensurables.

Dos tipos de escenarios son especialmente útiles:

- _Los escenarios de uso (también_ llamados escenarios de aplicación o escenarios de casos de uso) describen la reacción del sistema en tiempo de ejecución ante un determinado estímulo. Esto también incluye escenarios que describen la eficiencia o el rendimiento del sistema. Ejemplo: El sistema reacciona a la solicitud de un usuario en un segundo.
- _Los escenarios de cambio_ describen el efecto deseado de una modificación o extensión del sistema o de su entorno inmediato. Ejemplo: Se implementa funcionalidad adicional o requisitos para un cambio de atributo de calidad y se mide el esfuerzo o la duración del cambio.
#### 2.1 Forma
La información típica para escenarios detallados incluye lo siguiente:

- En forma abreviada (favorecida en el modelo Q42):
	- **Contexto/Antecedentes**: ¿Qué tipo de sistema o componente, cuál es el entorno o situación?
	- **Fuente/Estímulo**: Quién o qué inicia o desencadena un comportamiento, reacción o acción.
	- **Criterios métricos/de aceptación**: una respuesta que incluye una _medida_ o _métrica_

- La forma larga de los escenarios (favorecida por el `SEI` y `[Bass+21]`) es más detallada e incluye la siguiente información:
	- **ID del escenario**: un identificador único para el escenario.
	- **Nombre del escenario**: Un nombre breve y descriptivo para el escenario.
	- **Fuente**: La entidad (usuario, sistema o evento) que inicia el escenario.
	- **Estímulo**: El evento o condición desencadenante que el sistema debe abordar.
	- **Entorno**: El contexto o condición operativa bajo la cual el sistema experimenta el estímulo.
	- **Artefacto**: Los bloques de construcción u otros elementos del sistema afectados por el estímulo.
	- **Respuesta**: El resultado o comportamiento que exhibe el sistema en reacción al estímulo.
	- **Medida de respuesta**: El criterio o métrica mediante el cual se evalúa la respuesta del sistema.

## Ejemplos
1. https://docs.arc42.org/examples/quality-htmlsc-2/
2. https://docs.arc42.org/examples/quality-tpu-1/
3. Consulte el [sitio web del modelo de calidad Q42](https://quality.arc42.org/) para obtener ejemplos detallados de requisitos de calidad.

## Más información

- Len Bass, Paul Clements, Rick Kazman: “Arquitectura de software en la práctica”, 4.a edición, Addison-Wesley, 2021.
