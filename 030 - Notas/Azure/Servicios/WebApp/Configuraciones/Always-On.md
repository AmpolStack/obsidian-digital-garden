---
status: seed
tags:
  - stack/infra
  - type/concept
created: 2026-02-03
updated: 2026-04-06
---

Por defecto las aplicaciones no solo en [[Azure]], si no tambien en las *Cloud* e incluso en muchos frameworks web, existe el concepto de "apagar la aplicación si no se hace una request en X tiempo"

Esto quiere decir, que si no se hace una request por X tiempo, la aplicación se va detener, aunque su estado sea `running`. Esto no detiene la aplicación totalmente, pues, si un usuario realiza una request posterior a el apagado de la aplicación, ***Azure*** levantará la aplicación de nuevo, sin embargo, esto no evita que haya `downtime` en el proceso, y que muchas request devuelvan un `404`.

Por ende, esta configuración `always-on` permite que nunca suceda esto, por medio de unas request parciales que hace ***Azure*** en el runtime de la aplicación, para que nunca se apaguen.

> En muchos artículos se refiere a estas solicitudes cómo "trafico sintético".

