---
estado: semilla
tags:
- stack/frontend
- tipo/concepto
created: 2025-05-31
updated: 2026-04-06
---

Esta instancia carga los recursos `lazy` cuando el componente especificado entra en la vista del cliente


**Si no se especifica un componente**, se va disparar siempre que el [[@placeholder]] entre en vista del cliente.
En este caso es obligatorio el `@placeholder`:

```html
@defer (on viewport) {
  <large-cmp />
} @placeholder {
  <div>Large component placeholder</div>
}
```


**SI sí se especifica un componente**, este se dispara cuando el componente referenciado aparece en la vista del cliente:
```html
<div #greeting>Hello!</div>
@defer (on viewport(greeting)) {
  <greetings-cmp />
}
```

