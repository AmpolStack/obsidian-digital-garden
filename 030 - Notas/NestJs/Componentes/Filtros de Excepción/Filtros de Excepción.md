---
banner: https://miro.medium.com/v2/resize:fit:4800/format:webp/0*mxX7vfPgKke5d3fV.png
status: seed
tags:
  - type/concept
  - stack/backend
author: Heyther
created: "2026-11-29"
updated: "2026-11-29"
banner_position: 34
---
Al igual que en [[Spring Boot]], con instrucciones como `@RestControllerAdvice`, en [[NestJs]] se tiene una infraestructura dedicada para *catchear* las excepciones en mensajes de error validos en el contexto de *HTTP*.

![[Pasted image 20261129150359.png]]

El mecanismo se basa en filtros de salida, los cuales interceptan las excepciones definidas y permiten manipular las *responses* de los *endpoints* donde se apliquen.

