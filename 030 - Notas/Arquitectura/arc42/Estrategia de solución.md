---
status: evergreen
tags: [type/reference, type/architecture]
created: 2026-11-15
updated: 2026-11-15
banner: https://i.pinimg.com/1200x/9e/94/78/9e94780eb24b85222fdc2d2ac4998890.jpg
---

En los puntos anteriores se llevaba a cabo un ejercicio de reconocimiento y contextualización, sin embargo, es ahora que se inician a exponer las diferentes propuestas sobre las soluciones tecnológicas y su relación con las necesidades de negocio previamente establecidas.

En particular, se contienen los siguientes temas a tratar:
1. Decisiones tecnológicas
2. Decisiones sobre la descomposición de alto nivel del sistema, por ejemplo Uso de un patrón arquitectónico o patrón de diseño
3. Decisiones sobre cómo alcanzar objetivos clave de calidad
4. Decisiones organizacionales relevantes, por ejemplo: seleccionar un proceso de desarrollo o delegar determinadas tareas a terceros.

---
## Qué y cómo comunica?
Un error común es extenderse demasiado en esta sección, decir el **qué**, el **cómo** y el **por qué** sin detenerse a evaluar qué temas son validos de exponer, y con qué profundidad.

En términos simples, aquí se explican a muy grandes rasgos (alto nivel) las tecnologías a implementar, sean propias o de terceros, pero no se explora nunca en cómo hacerlo y cómo se comunican o interactúan estas soluciones entre sí, para eso existe la sección de [[Vista de bloques de construcción]].

Es decir, toma el **qué hacer**, no el **cómo hacer**. 

> Al igual que los puntos anteriores, se recomienda intentar en lo posible hacer breve las explicaciones, y no extenderse de sobremanera

---
## Formato

Se repite, no es obligatorio, pero algo muy útil para entenderlo, y desde una óptica muy similar a como se trabaja en *frameworks* como ***TOGAF** o ***Zachman*** es utilizar una lista de enfoques de solución o una tabla similar a la siguiente:

| **Objetivo de calidad** | **Escenario** | **Enfoque de solución** | **Enlace a los detalles** |
| ----------------------- | ------------- | ----------------------- | ------------------------- |
| _<Objetivo Q 1>_        | _<Texto>_     | _<Texto>_               | _<Enlace>_                |
| _<Objetivo Q 2>_        | _<Texto>_     | _<Texto>_               | _<Enlace>_                |
En donde el enlace de detalles puede hacer referencia a un **artículo**, un [[ADR]] o incluso otra sección que detalle más en especifico sobre la solución.

---
## **Ejemplos:** 

#### Ejemplo 1: Sin tabla
**Estrategia de solución para proyecto HtmlSC [](https://docs.arc42.org/examples/solution-strategy-htmlsc-1/#4-solution-strategy)**

1. Implemente HtmlSC principalmente en el lenguaje de programación Groovy y parcialmente en Java con dependencias externas mínimas.
2. Envolvemos esta implementación en un complemento de Gradle, para que pueda usarse dentro compilaciones automatizadas. Los detalles se dan en el [Guía de usuario de Gradle](https://docs.gradle.org/current/userguide/userguide.html). (El complemento Maven aún está en desarrollo).
3. Aplicar el [_patrón plantilla-método-_](https://sourcemaking.com/design_patterns/template_method/) para habilitar:
    - múltiples algoritmos de verificación
    - Salida tanto de HTML (archivo) como de texto (consola)
4. Confíe en las convenciones estándar de Gradle y Groovy para la configuración, teniendo un único archivo de configuración.
    - Para el complemento Maven, esto podría generar problemas.

#### Ejemplo 2: Con tabla

**Estrategia de solución para proyecto MaMa**
Por favor tenga en cuenta:

- En la vida real, incluirías enlaces a descripciones detalladas; eso se omite en este ejemplo.
- En este ejemplo, los enfoques se centran en requisitos específicos. Esto no es necesario: ciertos enfoques estratégicos en su sistema pueden ser bastante generales y no estar relacionados con requisitos específicos.

| Objetivo/Requisito                                                       | Enfoque arquitectónico                                                                                                                                                                                                                                                       | Detalles                                                                                         |
| ------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Estructura de datos flexible                                             | La estructura de la base de datos + el código de persistencia se genera completamente (100%) a partir del modelo UML                                                                                                                                                         |                                                                                                  |
| Flexibilidad en formatos de transmisión (CSV y formatos de registro fijo | Cree lenguajes específicos de dominio para configuraciones de importación/exportación de CSV y formato fijo. Cree un analizador basado en ANTLR para estos idiomas más los intérpretes correspondientes.                                                                     | Sección 8.2                                                                                      |
| Flexibilidad (formatos CSV/fix configurables)                            | Implementar un editor personalizado para CSV/arreglar DSL como complemento de Eclipse                                                                                                                                                                                        | Sección 8.2                                                                                      |
| Rendimiento (importación/procesamiento de 250k imágenes/24 horas)        | Trate las imágenes como un caso especial, almacene imágenes en el sistema de archivos en lugar de en la base de datos, cree una ruta/nombre de archivo único basado en cient-ID, incluya pruebas de carga en la compilación automática, cree un generador de datos de prueba | Incluya un caso especial para la persistencia de imágenes en el generador de código, Sección 8.1 |