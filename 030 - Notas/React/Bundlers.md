---
status: seed
tags:
  - stack/frontend
  - type/concept
created: 2026-11-05
updated: 2026-11-13
---

En [[React|React]] históricamente se ha ejecutado y creado aplicaciones por medio de el CLI oficial y funcionalidades propias, implementando un Package Manager (npm, pnpm, npx...etc).

Sin embargo hoy día se requieren otras operaciones, para intentar mejorar la seguridad y la optimización de los elementos. [[React|React]] no provee estas operaciones por defecto, sin embargo hay herramientas que si lo hacen, las cuales son precisamente los [[Bundlers]], ellos se encargan de 3 operaciones:

1. **Resolución de dependencias (Dependency Resolution)**

- **¿Qué hace?:** Analiza todo tu proyecto empezando desde el archivo principal (normalmente `index.js` o `main.jsx`). Rastrea todos los archivos que importas usando `import` o `require` (componentes propios, librerías de `node_modules` como el propio React, imágenes, estilos CSS, etc.).

- **Resultado:** Crea un "mapa" o **árbol de dependencias** de toda tu aplicación para asegurarse de que ningún archivo necesario se quede fuera.

1. **Transpilación y Transformación (Transpilation & Transformation)**

- **¿Qué hace?:** El navegador no entiende de forma nativa el código de React (como la sintaxis JSX) ni las últimas características de JavaScript moderno (ES6+). El bundler (usando herramientas integradas como Babel, SWC o Esbuild) traduce todo ese código especial a JavaScript estándar que cualquier navegador viejo o nuevo pueda ejecutar.

- **Resultado:** Convierte componentes como `<div>{props.name}</div>` en funciones JavaScript puras (`React.createElement(...)`) y procesa archivos CSS, Sass o imágenes para que puedan ser inyectados correctamente.

1. **Optimización y Minificación (Optimization & Minification)**

- **¿Qué hace?:** Reduce el tamaño del archivo final para que la aplicación cargue lo más rápido posible en el navegador del usuario. Esto incluye varias subtareas críticas:
    - **Tree Shaking:** Elimina el código muerto (funciones o librerías enteras que importaste pero que nunca llegaste a usar).
    - **Minificación:** Quita todos los espacios en blanco, comentarios y renombra las variables con nombres cortos (por ejemplo, cambia `let miVariableLarga` por `let a`).
    - **Code Splitting (División de código):** Opcionalmente, divide el gran paquete en trozos más pequeños (_chunks_) para que el usuario solo descargue la parte de la aplicación que necesita en ese momento exacto.


## Bundlers Usuales
- **Vite:** Usado por defecto.
- **WebPack:** Antigua, deprecado en la mayoría de casos.
- **Bun:** Moderno, rapido, embebe Vite u otros