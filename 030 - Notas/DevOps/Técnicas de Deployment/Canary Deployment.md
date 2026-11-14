---
estado: seed
tags:
  - stack/infra
  - type/concept
created: 2026-02-03
updated: 2026-04-06
---

> El origen de su nombre hace referencia a los "canarios" que fueron usados en los siglos XIX y XX para detectar la existencia de grisú (gas tóxico) en las minas de carbón.

La practica de dicha estrategia de despliegue tiene cómo objetivo el "probar" los últimos cambios de una aplicación en un **grupo especifico** de clientes, esta técnica requiere de ser monitoreada, para posteriormente aumentar el tamaño de este grupo si se considera que el despliegue está siendo efectivo, hasta realizar la migración al 100%.

Por ende se usa el "canario" cómo una metáfora sobre el cuidado en emergencia.

Esta estrategia tiene variaciones en su implementación, respecto a la forma de seleccionar estos **grupos específicos**, las implementaciones más relevantes son:
- ***Automatic Canary Deployment:*** Decide los **grupos específicos** arbitrariamente haciendo uso de algún algoritmo (los cuales suelen basarse en la región), donde además se asigna un multiplicador, el cual define qué tanto debe crecer el **grupo específico**, desde el 0% hasta el 100% del tráfico. Es relativamente poco usado, pues es bastante más altruista de lo que se requiere.
![[Automatic Canary Deployment.png|353x513]]

- ***Manual Canary Deployment:*** Es el más usado, y tambien el más rígido, requiere de toda la atención de los operadores, pues ellos deciden las reglas arbitrarias que usan para decidir a quien se les presentarán primero los últimos cambios, cual es el porcentaje de avance en las iteraciones y en general controlan y monitorean el proceso entero de deploy. Es el estándar de la industria, pues en casos de uso que son iguales de rígidos se requiere de medidas igual de rígidas.
![[Manuel Canary Deployment.png|379x723]]

> Este método requiere de un importante trabajo de un **Balanceador de carga**, por ende puede ser más costoso cómo infraestructura, solo los verdaderos casos de uso deberían hacer uso de dicha técnica, y por general no está implementado en los diferentes proveedores de **Cloud**, por ende es costoso incluso en personal, pues su orquestación es igualmente compleja.

> En **Azure** su implementación requiere de un ***Load Balancer*** externo, pues no es nativo.



