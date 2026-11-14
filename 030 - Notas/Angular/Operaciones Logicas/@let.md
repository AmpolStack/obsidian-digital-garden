---
estado: seed
tags:
  - stack/frontend
  - type/concept
created: 2025-05-31
updated: 2026-04-06
---

Define una variable constante con la instancia `@let`, util para cuando una variable es usada en multiples momentos de un template.

> Al igual que un `const`, la instancia `@let` no puede reasignarse, una vez se define en su creación el valor, no puede ser modificado.

debido a que una instancia `@let` se interpreta, puede almacenar variables renderizadas con pipes y otras operaciones (`+`, `-`, `*`,`/`, `%` ..etc)

```html
@let name = user.name;
@let greeting = 'Hello, ' + name;
@let data = data$ | async;
@let pi = 3.1459;
@let coordinates = {x: 50, y: 100};
@let longExpression = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit ' +
                      'sed do eiusmod tempor incididunt ut labore et dolore magna ' +
                      'Ut enim ad minim veniam...';
```



