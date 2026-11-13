Define el contenido a mostrar si las dependencias lazy no pudieron ser cargadas, por falda de conexión o similares.

```html
@defer {
  <large-component />
} @error {
  <p>Error fetching the content, check the connection</p>
}
```