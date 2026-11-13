Define una clausula que se dispara cuando una expresión ***Booleana*** es igual a `true`.

Se expresa con la palabra reservada `when`:
```html
@defer (when condition) {
  <large-cmp />
} @placeholder {
  <div>Large component placeholder</div>
}
```
