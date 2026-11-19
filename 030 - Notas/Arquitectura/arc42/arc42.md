---
status: evergreen
tags: [type/reference, type/architecture]
created: 2026-11-14
updated: 2026-11-18
banner: https://i.pinimg.com/1200x/9e/94/78/9e94780eb24b85222fdc2d2ac4998890.jpg
banner_position: 60
---

***Arc42*** es un *framework* o marco de trabajo documental enfocado en comunicar la arquitectura de software y de sistemas, esta es transversal a las herramientas usadas, no depende ni de las integraciones, el tamaño del proyecto, o la metodología de trabajo.

Hoy día es un estándar en la industria porque **combina estrategias de recolección de antecedentes formales** (como las que permite *TOGAF* con *ADM*, *Zachman* y demás) con una estructura clara y sencilla en el ámbito documental, la cual está más adaptada a los métodos agiles y formas de trabajar hoy día.

---
## Uso
Para usar dicho framework no hacen falta adquirir o ejecutar el mismo en un entorno específico, lo más común es simple y llanamente usar archivos clásicos de [[MARKDOWN]] y someterlo dentro de un sistema de control de versiones como *Git*.

---
## Filosofía
La razón principal sobre la existencia del marco es la de permitir acercar el contenido documental a los lectores de la forma más optima y organizada posible, esto implica que deben tener ciertas consideraciones respecto a la simplicidad, asertividad y cantidad del contenido propuesto.

- El contenido que es denso y extenso tiende a ser poco claro
- El contenido escueto y deliberado tiende a ser poco específico.

Por ende se debe procurar un balance sobre ello, y encontrar la manera de solventar las necesidades documentales por medio de las palabras correctas, y sin repetir contenido (lease [[trazabilidad]] para expandir).

---
## Sobre las plantillas y personalización
[[030 - Notas/Arquitectura/arc42/arc42|arc42]] está pensado para fungir como un "rector de contenido", y posee una gran variedad de plantillas que abordan el contenido con una estructura clara. Pero estas plantillas no deben ser tratadas como estáticas, y no cambiantes, por el contrario, [[030 - Notas/Arquitectura/arc42/arc42|arc42]] recomienda adaptar dichas plantillas y el contenido de cada sección a las necesidades de su proyecto.

Por ejemplo, si un proyecto muy grande y robusto necesita expresar y definir la Misión, la Visión, objetivos específicos y generales de una forma más elaborada, el framework permite la total adaptación a estos cambios, y soporta los mismos.

> Las únicas consideraciones es que la plataforma recomienda tomar precaución sobre el cómo se adapta el contenido ya que debe tomarse en cuenta que el objetivo de documentar es aclarar dudas o enseñar al lector, y un contenido más denso y poco claro puede generar el efecto contrario.

---
## Estructura
Como se dijo anteriormente *arc42* no es más que un marco de trabajo documental, es decir, una guía sobre cómo modelar la arquitectura para su presentación al público (que pueden ser los dueños del proyecto, los usuarios, empleados...etc).

![[Pasted image 20261118223129.png]]

Esto lo logra mediante una estructura distribuida de la siguiente forma:
1. **[[Introducción y objetivos]]:** Metas del negocio y de la arquitectura, junto con los objetivos de calidad.

2. **[[Restricciones]]:** Límites técnicos, organizativos o legales que se deben respetar.
3. **[[Contexto y alcance]]:** Cómo se comunica y conecta el sistema con usuarios y otros sistemas externos.
4. **[[Estrategia de solución]]:** Ideas y patrones fundamentales que dan forma a la arquitectura.
5. **[[Vista de bloques de construcción]] (Building block view):** Descomposición estática del sistema en componentes, módulos o servicios.
6. **[[Vista en tiempo de ejecución]] (Runtime view):** Comportamiento y escenarios principales del sistema en acción.
7. **[[Vista de despliegue]] (Deployment view):** Infraestructura física o en la nube (hardware, redes, topología).
8. **[[Conceptos transversales]]:** Temas técnicos que atraviesan todo el sistema (ej. seguridad, manejo de errores, logging).
9. **[[Decisiones de arquitectura]]:** Registro de las decisiones clave y su justificación (tipo ADR).
10. **[[Requisitos de calidad]]:** Escenarios de calidad y atributos específicos.
11. **[[Riesgos y deuda técnica]]:** Problemas conocidos y puntos débiles actuales.
12. **[[Glosario]]:** Definición de los términos y conceptos clave del dominio

