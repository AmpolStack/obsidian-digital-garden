---
estado: seed
tags:
  - stack/frontend
  - type/moc
created: 2026-01-11
updated: 2026-10-20
---

Se define, dentro de contexto de los [[Components]], cómo la posibilidad de cargar las dependencias (`styles`, `scripts`, `fonts`,  `images`, `audio`, `video`) de forma perezosa, `lazy`.

> Así mismo, esto significa que los pipes, directives y componentes dentro de la definición del diferido va cargar de forma perezosa. 

Con la clausula `@defer` dentro de corchetes, así mismo con la posibilidad de personalizar el **disparador** de la carga de las dependencias.

ejemplo:
```html
@defer {
  <large-component />
}
```


## Propiedades del diferido
Si bien, un diferido por defecto tiene un comportamiento imaginable, se le pueden adicionar opcionales, estos son:
- [[@loading]]
- [[@placeholder]]
- [[@error]]

ejemplo:
```html
@defer {
  <large-component />
} @loading {
  <img alt="loading..." src="loading.gif" />
} @placeholder {
  <p>Placeholder content</p>
} @error {
  <p>Error fetching the content, check the connection</p>
}

```


> El usar cualquier instancia no implica usar las otras, y no cumplen ningún orden en particular, lo único obligatorio es instanciar el `@defer` antes del resto.


## Prefetch
Dentro de la carga diferida clásica se pueden incluir el parámetro `prefetch`, el cual separa la carga en 2:

- Con `fetch`: Carga las imágenes, videos, audio, solicitudes http iniciales, metadatos... entre otros recursos externos, con el [[Trigger]] especificado. 
- Con `prefetch`: carga los elementos en código (`html`, `css`, `javascript`, `angularComponents, directives, pipes, templates`), con el [[Trigger]] especificado.

Con la forma:
```html
@defer(fetch; prefretch)
```

ejemplo:
```html
@defer (on interaction; prefetch on idle) {
  <large-cmp />
} @placeholder {
  <div>Large component placeholder</div>
}
```

