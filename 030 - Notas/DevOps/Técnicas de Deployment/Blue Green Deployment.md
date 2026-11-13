---
estado: semilla
tags:
- stack/infra
- tipo/concepto
created: 2026-01-31
updated: 2026-04-06
---

Esta técnica consiste en realizar un cambio de versionado de forma rápida y parcialmente instantánea entre 2 instancias de una aplicación, donde:
- ***Blue:*** La versión actual.
- ***Green:*** La versión con cambios.

Cómo una analogía sencilla, este tipo de deployment es muy similar a aquella escena de *Indiana Jones*, en donde el personaje principal intercambia el objeto sobre el rayo de luz sin que el cambio sea detectado.
![[image-6.png|356x275]]

Este deployment sigue los siguientes pasos:
1. **Fase pre-deploy**: Es el contexto en el cual los usuarios tienen su trafico dirigido al 100% en el ***Blue Node***.
2. **Fase de intercambio de procesos:** En esta fase se intercambian los procesos entre los slots (la implementaciones de este paso suelen variar bastante), sin embargo, aún no redirige el trafico.
3. **Fase de intercambio de rutas:** En esta etapa se redirige el trafico al ***Green Node***, sin embargo, para asegurar un casi 0% de downtime (tiempo fuera) se hace uso de un **Balanceador de carga**, el cual administra poco a poco los nodos, haciendo que eventualmente solo devuelva el ***Green Node***.
4. **Fase de clausura:** Una vez realizado el intercambio de las rutas, el **balanceador de carga*** envía todo el tráficos al ***Green Node***, "refresca" las *urls* viejas y las redirecciona a nuevas, así mismo cómo se sirve a los usuarios con las *urls* nuevas.  


![[Deployment tecnics-1.png|360x633]]

> Con ***urls*** nuevas y viejas se refiere a las ***urls*** que no realizan búsqueda por ***DNS***, es decir, las ***urls*** por ***IP***.

> Muchos proveedores de cloud hacen uso de dicha técnica por defecto de forma nativa, por ejemplo, en **Azure*** esta realización se hace de forma nativa con los [[Slot Swapping]].
