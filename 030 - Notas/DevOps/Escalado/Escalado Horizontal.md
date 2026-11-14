---
estado: seed
tags:
  - stack/infra
  - type/concept
created: 2026-02-06
updated: 2026-04-06
---

Esta técnica de escalado se basa en las **instancias**, entendiendo que una **instancia** es un *VM* que corre el software.

Mientras en el [[Escalado Vertical]] se aumentan las capacidades de una sola *VM*, en el [[Escalado Horizontal]] se incluyen más *VM* que corren el software, y un **balanceador de carga** se encarga de distribuir todo el tráfico entre cada **instancia**.

Puede parecer redundante e innecesario, pues al final las capacidades computacionales van a ser las mismas, pero distribuidas, es decir, por ejemplo:
> 1 VM grande = 2 VM medianas

Sin embargo resuelve un problema, pues si una *VM* se cae, la aplicación seguirá recibiendo tráfico perfectamente, en caso, si se tiene una sola **instancia** y esta se cae, deja de recibir trafico.

Pensar por ejemplo en un sistema bancario, en dicho contexto es prácticamente inaceptable que se caiga completamente, por ende ellos optan por escalar horizontalmente para asegurarse que SIEMPRE estén operando.

> Esta técnica es más cara que el [[Escalado Vertical]], pero es hoy día una mejor practica, sin embargo, una aplicación mediana y pequeña no debería exceder su uso, pues con alguna o algunas instancias extra corriendo es más que suficiente.
