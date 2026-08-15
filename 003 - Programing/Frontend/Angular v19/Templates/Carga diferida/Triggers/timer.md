Se dispara e inicia a cargar el contenido diferido una vez el tiempo especificado pase:

```html
@defer (on timer(500ms)) {
  <large-cmp />
} @placeholder {
  <div>Large component placeholder</div>
}
```

> El parámetro de duración solo puede especificarse en `ms` o `s`

