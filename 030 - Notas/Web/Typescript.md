---
estado: semilla
tags:
- stack/frontend
- tipo/concepto
created: 2026-08-14
updated: 2026-11-13
---

# Typescript

Lenguaje de programación **tipado estáticamente** que es un *superset* de [[Javascript]]. Todo código JS válido es TS válido, pero TS añade tipos en tiempo de compilación.

## Ventajas
- Detección de errores en compilación (no en runtime).
- Autocompletado y refactoring seguro en el IDE.
- Tipos reutilizables con `interface`, `type` y genéricos.

## Ejemplo
```ts
interface User {
  id: number;
  name: string;
}

function greet(user: User): string {
  return `Hola, ${user.name}`;
}
```

## ¿Dónde se usa?
- [[Angular]] está escrito en Typescript y lo utiliza como lenguaje principal.
- [[React]] y [[Docusaurus]] lo soportan con archivos `.tsx`.
- Se compila a [[Javascript]] mediante `tsc` o *bundlers* como Vite.
