---
estado: seed
tags:
  - stack/frontend
  - type/concept
created: 2025-05-29
updated: 2026-04-06
---

He de definir las reglas más importantes en los [[Bindings]].
1. **Para con los `[prop]`**:  Una propiedad solo puede ser definida si:
- El mismo es una propiedad nativa del `DOM`.
- El componente hijo llamado tiene definida la entrada con un `input`

2. **Para con los (prop)** : Una propiedad puede ser definida si:
- El mismo es un evento nativo del `DOM`, por ejemplo:
 ```ts
 // En el template
<button (click)="functionCustom($event)">Click me</button>

// En el componente TypeScript
functionCustom(event: Event) {
  const target = event.target as HTMLElement;
  console.log(target.textContent);
  
  // O si necesitas propiedades específicas del elemento
  if (event.target instanceof HTMLButtonElement) {
    console.log(event.target.disabled);
  }
}
```

- El componente hijo define un `output` que el padre implementa en un método.

3. **Para con los `[(prop)]`**: Solo pueden ser llamados si en el componente de define un `model`
