---
status: in-progress
tags: [task]
created: 2026-11-14
updated: 2026-11-18
banner: "[[Pasted image 20261113171856.png]]"
priority: low
scheduled: 2026-11-13
tasknotes_manual_order: tntmzzzzzzzx
---

## Descripción
Tengo pendiente la documentación del proyecto, y ocupo empezar a implementarla, no llevará mucho tiempo, al menos debería encargarse de lo fundamental y empezar a codear de nuevo el proyecto, o en su defecto generar una hoja de ruta en general.
## Recursos
Se plantea usar un *framework* de construcción de sitios de documentación estáticos, la relación y consideración de los mismos se encuentra en la siguiente tabla:

| **Herramienta**         | **Nivel de Estética Base**  | **Facilidad de Personalización**   | **Peso / Performance**     | **Proceso de Build**   |
| ----------------------- | --------------------------- | ---------------------------------- | -------------------------- | ---------------------- |
| **Astro Starlight**     | Excelente (Ultra moderno)   | Excelente (Tailwind/React/Vue/CSS) | Excelente (Sin JS cliente) | Sí (Vite/Astro)        |
| **VitePress**           | Excelente (Elegante/Limpio) | Muy bueno (Vue / CSS)              | Muy bueno (Muy rápido)     | Sí (Vite)              |
| **Material for MkDocs** | Muy Bueno (Material Design) | Muy bueno (Vía CSS / YAML)         | Muy bueno (Estático puro)  | Sí (Python / CLI)      |
| **Docsify**             | Muy Bueno (Sencillo)        | No tan bueno (Vía CSS / Plugins)   | Muy bueno (Ligero)         | **No** (En el cliente) |
## Notas
Ya existe el pre-hecho de [[TOGAF]], y esta ya implementa gran parte de las apreciaciones, pero sin embargo la idea es movilizar los esfuerzos de documentación hacia [[010 - Inbox/arc42]]