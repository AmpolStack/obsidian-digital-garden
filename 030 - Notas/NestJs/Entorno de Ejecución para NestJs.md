---
banner: https://miro.medium.com/v2/resize:fit:4800/format:webp/0*mxX7vfPgKke5d3fV.png
status: seed
tags:
  - type/concept
author: Heyther
created: "2026-11-24"
updated: "2026-11-24"
banner_position: 34
---
[[NestJs]] fue creado asumiendo que las personas utilizarían ***NodeJs*** de forma automática y por ende fue adaptado a ese entorno en particular, sin embargo en los últimos años ha brindado soporte para:
- **Bun**
- **Yarn**
- **Pnpm**

Al ejecutar 
```bash
nest new project-name
```
Este permite tomar como opción cualquiera de los entornos previamente listados, además de muchos otros agregados (*linters*, *skills*, *servicios*, etc)

Sin embargo, a pesar de todo, ***NodeJs*** aún presenta ventajas de compatibilidad sobre el resto de entornos, y por ende, a pesar del lento performance que este ofrece es lo más común de usar, pues con otros entornos puede llegar a presentar imprevistos con alguna librería suya.
