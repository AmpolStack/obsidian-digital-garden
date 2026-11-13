---
estado: semilla
tags:
- stack/infra
- tipo/concepto
created: 2026-01-23
updated: 2026-04-06
---

El [[Slot Swapping]] o cambio de Ranura hace referencia a la posibilidad de cambiar entre [[Slot]] mientras se ejecutan en runtime, para evitar el **Downtime** o tiempo muerto.
Es decir, cambiar rápidamente el código y variables de entorno entre [[Slot]] mientras se ejecutan en runtime, remplazando las URL...etc.

El [[Slot Swapping]] tiene la siguiente pipeline:
1. Cambia variables de entorno (las cuales no estén marcadas cómo [[Slot Variables]]).
2. Cambia el código entre [[Slot]].
3. Inicia los Slots de forma diferencial.
4. Ejecuta **health checks**
5. Si los **health checks** devuelven un **200OK** realiza el cambio de URL, de no ser así cancela el Swap.

> Si no están setteados los **health checks** estos pasos se omiten


> Sin embargo se recomienda incluirlos, puesto que pueden influir en un **Zero Downtime** entre **Slots**


El **Slot Swapping** tiene 2 modalidades:
1. **Slot Swapping Directo:**
![[Slots image 1.png|833x584]]

2. **Slot Swapping con preview:**
![[Swap with preview image-1.png|434x801]]