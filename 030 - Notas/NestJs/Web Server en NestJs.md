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
En relación con las [[plataformas en NestJs]], el *Web Server* es el resultado indirecto de la decisión anterior, puesto que el adaptador seleccionado determina qué *Web Server* usará su aplicación.

Entre los mencionados están los siguientes junto con el *Web Server* que usa por detrás:

| Plataforma         | Web Server Usado                                                 |
| ------------------ | ---------------------------------------------------------------- |
| `platform-express` | *Express*                                                        |
| `platform-fastify` | *Fastify*                                                        |
| `platform-node`    | Node puro (sin *framework* intermedio), por medio de `node:http` |
> Justo porque *Node* no utiliza un intermedio, es por el momento la opción más veloz, desde la documentación es ampliamente recomendado migrar a ella, en la versión `v12` aún sigue siendo *Express* la acercada por defecto en [[NestJs]], pero para la `v13` se ha comunicado que se usará por defecto el adaptador de *NodeJs*.