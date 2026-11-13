---
estado: semilla
tags:
- stack/backend
- tipo/concepto
created: 2026-10-03
updated: 2026-10-03
---

En [[Python]] no existen formalmente modificadores de acceso, es decir, no existe una barrera real entre el lenguaje y las restricciones de acceso en los objetos del lenguaje, sin embargo, la comunidad de desarrolladores si ha adecuado unos estándares bastante simples en relación a dichas necesidades, estos son los siguientes:

- **Public:** Por defecto en [[Python]] se puede considerar que todas las variables son publicas, al igual que el comportamiento general de todos los objetos.
- **Protected:** La comunidad ha acuñado la siguiente sintaxis para expresar que se debe tratar como a un privado y no invocar externamente `_variable`:
- **Private:** Para este caso se tomó la sintaxis de `__variable` con 2 `_` y es importante señalar que [[Python]] si que toma un comportamiento respecto a esta sintaxis, puesto que impide el acceso directamente mediante `__variable`, en su lugar renombra la propiedad de acuerdo al siguiente patrón `object._class__variable` evitando solapamientos entre propiedades heredadas.
- **Dunder:** Caso especial, hace referencias a métodos del lenguaje, como `__name__` o `__str__`, `__eq__`...etc.


