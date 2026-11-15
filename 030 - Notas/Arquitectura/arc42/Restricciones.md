---
status: evergreen
tags: [type/reference, type/architecture]
created: 2026-11-15
updated: 2026-11-15
banner: https://i.pinimg.com/1200x/9e/94/78/9e94780eb24b85222fdc2d2ac4998890.jpg
---
Aquí se deben abordar todos las restricciones que limitan la libertad de los arquitectos para tomar las decisiones de diseño e implementación o de decisión en los procesos de desarrollo. 

> Las restricciones más comunes abortan lo que tiene que ver con el sistema en particular, como las definidas por la propia lógica de negocio.
> 
> **Ejemplo:** El sistema debe ser compatible y ejecutarse en sistemas Linux, Windows y Mac-OS.
> 
> Pero es totalmente valido e incluso recomendado al añadir las referentes a los contextos organizaciones y empresariales (por 
> 
> **Ejemplo 1:** Se debe desplegar en infraestructura propia.
> **Ejemplo 2:** El presupuesto es limitado y no hay espacio para adquisición de licencias.

Suele ignorarse este punto, sin embargo se ignora la importancia que tiene sobre la prospección, porque todo quien quiera proponer un proyecto, una optimización, una migración, un desarrollo, o lo que sea, debe conocer este contexto, o de lo contrario chocará con las realidades descritas en este documento.

**Ejemplo:** Restricciones para el verificador de cordura HTML[](https://docs.arc42.org/examples/constraints-1/#2-constraints-for-html-sanity-checker)

HtmlSC será:
- independiente de la plataforma y debe ejecutarse en los principales sistemas operativos (Windows™, Linux y Mac-OS™)
- integrado con la herramienta de compilación Gradle
- ejecutable desde la línea de comando
- desarrollado bajo una licencia liberal de código abierto