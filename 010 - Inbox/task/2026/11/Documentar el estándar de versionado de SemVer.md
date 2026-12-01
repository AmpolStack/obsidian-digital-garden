---
tags:
  - task
created: 2026-11-18T22:56:04.040-05:00
updated: 2026-11-18T22:56:04.040-05:00
banner: "[[Pasted image 20261113171856.png]]"
status: open
priority: normal
scheduled: 2026-11-18
---

### 1. Lo esencial

|Recurso|Link|Para qué sirve|Profundidad|
|---|---|---|---|
|**Especificación SemVer 2.0.0**|[https://semver.org/lang/es/](https://semver.org/lang/es/)|La spec completa. Es corta (se lee en 15 min) y es la fuente de verdad.|Léela entera|
|**Conventional Commits 1.0.0**|[https://www.conventionalcommits.org/es/v1.0.0/](https://www.conventionalcommits.org/es/v1.0.0/)|Convención de mensajes de commit que permite automatizar SemVer.|Léela entera|
|**Keep a Changelog**|[https://keepachangelog.com/es-ES/1.1.0/](https://keepachangelog.com/es-ES/1.1.0/)|Formato estándar del CHANGELOG (Added, Changed, Fixed...).|Léela entera|
|**Calculadora SemVer de npm**|[https://semver.npmjs.com](https://semver.npmjs.com)|Para jugar con rangos (`^1.2.0`, `~1.2.0`) y entender cómo los resuelven los gestores de dependencias.|10 min de práctica|

### 2. Herramientas de automatización (elige una)

|Herramienta|Link|Cuándo elegirla|
|---|---|---|
|**release-please** (Google)|[https://github.com/googleapis/release-please](https://github.com/googleapis/release-please)|Mi recomendación para ti: abre un PR de release automático a partir de tus commits, y funciona bien con Java/Maven y monorepos.|
|**release-please-action**|[https://github.com/googleapis/release-please-action](https://github.com/googleapis/release-please-action)|La integración con GitHub Actions de la anterior.|
|**git-cliff**|[https://git-cliff.org](https://git-cliff.org)|Si solo quieres generar el changelog y decidir tú la versión. Ligera y muy configurable.|
|**semantic-release**|[https://github.com/semantic-release/semantic-release](https://github.com/semantic-release/semantic-release)|Totalmente automático, pero más orientado al ecosistema JS.|
|**commitizen**|[https://commitizen-tools.github.io/commitizen/](https://commitizen-tools.github.io/commitizen/)|Asistente interactivo para escribir commits correctos y subir versión.|
|**JReleaser**|[https://jreleaser.org](https://jreleaser.org)|Orientado a proyectos Java: releases, changelog, publicación de artefactos.|

### 3. Para que nadie rompa la convención

|Herramienta|Link|Qué hace|
|---|---|---|
|**commitlint**|[https://commitlint.js.org](https://commitlint.js.org)|Valida que los mensajes de commit cumplan Conventional Commits (en un hook o en CI).|

### 4. Lo que va más allá de lo básico (y lo que separa al experto)

|Recurso|Link|Por qué importa|
|---|---|---|
|**Ley de Hyrum**|[https://www.hyrumslaw.com](https://www.hyrumslaw.com)|Explica por qué “qué es un breaking change” es más difuso de lo que parece. Lectura de 5 min con mucho valor.|
|**Cargo SemVer Compatibility**|[https://doc.rust-lang.org/cargo/reference/semver.html](https://doc.rust-lang.org/cargo/reference/semver.html)|Lista concreta de qué cambios son mayores y cuáles menores. Es de Rust, pero los ejemplos aplican a cualquier lenguaje.|
|**Go: Módulos v2**|[https://go.dev/blog/v2-go-modules](https://go.dev/blog/v2-go-modules)|Muestra cómo un ecosistema maneja un salto de MAJOR en la práctica.|
|**Schema evolution (Confluent)**|[https://docs.confluent.io/platform/current/schema-registry/fundamentals/schema-evolution.html](https://docs.confluent.io/platform/current/schema-registry/fundamentals/schema-evolution.html)|Modos de compatibilidad (backward, forward, full) para tus esquemas Avro. Es lo más relevante para Epora.|
|**Apicurio Registry docs**|[https://www.apicur.io/registry/docs/](https://www.apicur.io/registry/docs/)|Reglas de compatibilidad en el registry que ya usas.|

### 5. Para contexto (opcional)

|Recurso|Link|Para qué|
|---|---|---|
|**CalVer**|[https://calver.org](https://calver.org)|Para entender la alternativa y por qué no es tu caso.|
|**EffVer**|[https://jacobtomlinson.dev/effver/](https://jacobtomlinson.dev/effver/)|La propuesta moderna, para tener criterio al compararla.|

### Orden sugerido

1. **SemVer, Conventional Commits y Keep a Changelog** (una tarde).
2. **La calculadora de npm**, para interiorizar los rangos.
3. **Ley de Hyrum y la guía de Cargo**, para saber qué cuenta como breaking change.
4. **release-please en un repo de prueba**, porque se aprende más montándolo que leyendo.
5. **Schema evolution de Confluent**, cuando llegues a versionar eventos.
