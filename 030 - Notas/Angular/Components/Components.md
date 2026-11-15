---
status: seed
tags:
  - stack/frontend
  - type/moc
created: 2025-05-17
updated: 2026-04-06
---

Un componente se define cómo una pieza de la vista, encargada de las operaciones relacionadas con la lógica detrás de ella, con el decorador `@Component`, esta se compone por 3 partes:
- Plantilla [[HTML]]
- Plantilla [[CSS]]
- Clase de [[Typescript]]

Ejemplo:

```ts
@Component({
  selector: 'profile-photo',
  template: `<img src="profile-photo.jpg" alt="Your profile photo">`,
  styles: `img { border-radius: 50%; }`,
})
export class ProfilePhoto { }
```

Si es necesario separar los archivos de [[HTML]] o [[CSS]] se opta por usar las propiedades `templateUrl` y `styleUrl`, en donde el path del archivo es indicado relativo al componente

> Desde angular 19 la propiedad `standalone` es por defecto igual a `false`, por lo que puede usar las sentencias `import` sin problemas de por medio

```ts
import {ProfilePhoto} from './profile-photo';
@Component({
  // Import the `ProfilePhoto` component in
  // order to use it in this component's template.
  imports: [ProfilePhoto],
  /* ... */
})
export class UserProfile { }
```
