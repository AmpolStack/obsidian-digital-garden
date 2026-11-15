---
status: seed
tags:
  - type/reference
created: 2026-03-13
updated: 2026-04-06
---

El *Routing* es bastante sencillo en esta plataforma, se puede crear de 2 maneras:

1. **Nombre del archivo y posición respecto a la carpeta raíz**:  Cómo se dijo anteriormente, la ruta `./src/pages` funciona cómo la carpeta raíz para la documentación, por ende, *Docusaurus* asigna la ruta con el nombre del archivo, por ejemplo: 
- Si se crea el archivo `./src/pages/hello.md`, la ruta asignada será `domain.com/hello`.
- Si por el contrario se crea el archivo en `src/pages/greeting/hello.md`, la ruta asignada será `domain.com/greeting/hello`.

1. **Metadato Slug en Markdown**: Si se crea un archivo de *Markdown* y dentro se asigna la propiedad `slug`, esta almacenará la ruta global del archivo:
```markdown
---
title: hello
description: my hello description
slug: /
---
```

> En dicha forma, el archivo irá a la ruta `domain.com/`

