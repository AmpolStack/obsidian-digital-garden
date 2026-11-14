---
estado: seed
tags:
  - stack/backend
  - type/concept
created: 2026-10-03
updated: 2026-10-20
---

Es un framework de [[Python]] pensado para la simplicidad y la manipulación de plataformas en la web, no suena a ser una excelente idea en un mercado repleto de soluciones optimizadas, más sin embargo permite exportar a producción proyectos supremamente rápido.

## Proyecto vs App
En *django* existe la separación entre un proyecto y un app, entendiendo que el proyecto es la raíz del software, sobre el cual se comparten todos los módulos y se opera en comunión, algo así como el `pom.xml` en [[Java]] o el `Solution` de [[C#/C#|C]].

Y por su parte el app es un módulo independiente que tiene una serie de tareas a ejecutar y es mucho más especifico que un proyecto.

Para crear un proyecto de django hay que ejecutar el siguiente comando:
```bash
django-admin startproject configuracion .
```