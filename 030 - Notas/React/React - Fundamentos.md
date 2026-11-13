---
estado: semilla
tags:
- stack/frontend
- tipo/concepto
created: 2026-08-14
updated: 2026-08-14
---

# React

Librería de [[Javascript]] (y [[Typescript]]) creada por *Facebook* para construir interfaces de usuario basadas en componentes.

## Conceptos centrales
- **Componentes**: funciones que devuelven UI (`function Card() { ... }`).
- **JSX**: sintaxis que mezcla HTML y lógica.
- **Estado y props**: datos locales y datos pasados entre componentes.
- **Hooks**: `useState`, `useEffect`, `useContext`...

```jsx
function Counter() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(count + 1)}>{count}</button>;
}
```

## Usos
- SPA interactivas.
- Base de [[Docusaurus]] para documentación (`.jsx` / `.tsx`).
