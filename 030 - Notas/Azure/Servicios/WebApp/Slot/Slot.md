---
status: seed
tags:
  - stack/infra
  - type/moc
created: 2026-01-22
updated: 2026-04-06
---

Un **Slot** es una unidad o replica de una [[WebApp]], tambien denominado **Ranura**, el mismo corre sobre Azure con lo que debería ser una copia inexacta de la [[WebApp]] principal.

![[Slots image.png|493x456]]

Cada **Slot** (excepto el principal) tendrá una variante de la URL de la aplicación que se forma de la siguiente forma:
```
<url-principal>-<nombre del slot>
```
Cómo por ejemplo:
- **Original**: `https://application-dev`
- **Staging**: `https://application-dev-staging`

Por lógica, el uso de **Slots** es el mismo que se le da a los **Ambientes** dentro de una aplicación, generalmente corresponden a:
- **Production:** El **Slot** principal, el cual sirve a los usuarios 
- **Staging:** Un **Slot** temporal o parcialmente temporal el cual sirve para "comprobar" que los cambios efectuados en una instancia de la aplicación funcionan correctamente y pueden llevarse a cabo en producción.
- **Testing:** Un **Slot** dedicado explícitamente a las pruebas.
- **Development:** Un **Slot** que puede ser usado por el equipo de desarrollo para acceder a recursos en la cloud que no pueden tomar si lo despliegan en local.

> En **Azure**, Solo se puede acceder a los [[Slot]] si se usa desde un [[Plan de Azure]] del tipo S1 (cómo mínimo) y superiores 

> En **Azure** las aplicaciones SIEMPRE tienen al menos un slot, si la aplicación no define por lo menos un **Slot** manualmente esta creará internamente uno con el nombre **PRODUCTION**.
> 
> En caso de crear un **Slot**, la aplicación raíz si lo mostrará visualmente y la aplicación principal pasará a tener el nombre de **Production**