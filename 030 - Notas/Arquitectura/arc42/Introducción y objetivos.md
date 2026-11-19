---
created: 2026-11-15
updated: 2026-11-15
banner: https://i.pinimg.com/1200x/9e/94/78/9e94780eb24b85222fdc2d2ac4998890.jpg
status: evergreen
tags:
  - type/reference
  - type/architecture
---
En esta sección se describen los requisitos relevantes y las "fuerzas impulsoras" que se deben tomar en cuenta a la hora de analizar el proyecto. 

Debe desarrollarse desde un nivel de abstracción alto, pues la lógica que se define aquí no aborda ni tecnologías, ni frameworks ni nada por el estilo, **aborda pura y duramente *lógica de negocio***.
## Puntos
Si bien, [[030 - Notas/Arquitectura/arc42/arc42|arc42]] no limita el contenido, ni tampoco recomienda usar exclusivamente ciertas secciones sobre otras, sí deja en claro el "mínimo ideal" del contenido que debe haber, y estos son los siguientes: 

---
### 1.1 Resumen de los requisitos
Aquí se definen los requisitos funcionales, las "fuerzas impulsoras", y si es necesario enlazar información sobre donde encontrarlas.

>En el mismo normalmente de desarrolla también la **introducción, objetivos, misión, visión,** etc. no está limitado a nada, se puede incluir de todo, sin embargo se recomienda un contenido escueto e ir al grano.

**Ejemplo:**
https://docs.arc42.org/examples/overview-example-3/

---
### 1.2 Objetivos de calidad

En el se definen los [[Requisitos de calidad obligatorios]] relacionados a la calidad del proyecto, no relacionados con la motivación si no que funcionan más bien como *KPIs* los cuales serán métricas de éxito en el proyecto.

> Por lo general, **se recomiendan 3, pero el máximo es de 5**, ya que el objetivo de esta sección es ir al grano se desaconsejan más

#### Estándar
Ahora bien, no es para nada obligatorio, pero existe una ISO la cual relaciona los posibles tópicos a tratar dentro de los objetivos, se desarrollan en la siguiente tabla: 
![[iso-25010-2023-topics-en.svg]]

**Ejemplo:**

| Prio | Objetivo de calidad | Descripción                                                                                                     |
|------|---------------------|-----------------------------------------------------------------------------------------------------------------|
| 1    | Precisión           | Todas las mediciones y cálculos deberán ser correctos y precisos dentro del rango de desviación especificado.   |
| 2    | Robusta             | El sistema deberá funcionar de manera confiable en todos los entornos y condiciones de operación especificados. |
| 3    | Facilidad de uso    | Facilidad de uso por parte del policía, especialmente en el caso de perseguir otro vehículo                     |

---

## 1.3 Partes interesadas (stakeholders)
Esta es una forma clásica y muy abordada por otros sistemas documentales, o formatos de trabajo y toma de requerimientos, se trata de toda organización, rol o persona la cual: 

- Debe conocer la arquitectura
- Estar convencido o informado de la arquitectura
- Tiene que trabajar con la arquitectura o con el código
- Necesita la documentación de la arquitectura para su trabajo
- Debe tener que tomar decisiones sobre el sistema o su desarrollo


### Estándar
Nuevamente, no es obligatorio, pero se suele adicionar la siguiente tabla al apéndice del documento, normalmente se lleva a cabo cuando hace parte de procesos de documentación internos.

| Rol/Nombre | Contacto | Expectativas |
| ---------- | -------- | ------------ |
| …          | …        | …            |
