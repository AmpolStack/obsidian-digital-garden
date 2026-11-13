---
estado: semilla
tags:
- stack/infra
- tipo/concepto
created: 2026-02-03
updated: 2026-04-06
---

Muchas veces confundido cómo parte de las [[Técnicas de Deployment en Producción]], es una **estrategia** cuya función es la de probar cambios, y determinar si estos solucionan o mejoran un comportamiento determinado por el negocio.

En términos simples, entendiendo que existe la aplicación general o instancia **A**, se libera una instancia **B** de la aplicación, la cual tiene distintos cambios, y se despliega para un numero limitado de usuarios, y se monitorizan ambas instancias, posteriormente se compara el comportamiento, y se determina de acuerdo a los parámetros monitorizados si este es un cambio positivo.

Por ejemplo: 

**1. Postulado:** "Se tiene una *e-commerce* de venta de ropa, el mismo tiene una *landing page* la cual se sospecha no es lo suficientemente atractiva para los usuarios, y por ende se pierden ventas."

**2. Solución propuesta en uso de [[A-B Testing]]:** Realizar una *landing page* alternativa, la cual puede ser más atractiva para los usuarios, se va desplegar y se va servir a un numero limitado de usuarios.

De acuerdo con la monitorización de ambas instancias (**A-B**), existen 3 escenarios posibles:
- Si la instancia **A** fue más exitosa en ventas:  quiere decir que la *landing page* original es aún más atractiva o más competente para las necesidades de los usuarios, y tiene un impacto positivo para el negocio, por ende hay que sostener esta instancia cómo la correcta, y desechar la instancia **B**.
- Si la instancia **B** fue más exitosa en ventas: quiere decir que esta alternativa si presenta un impacto positivo en las ventas, y por ende se debería desplegar a un publico más grande o a todo el publico en general.
- Si la instancia **A-B** presentan un numero casi idéntico o idéntico en ventas: quiere decir que la influencia de la *landing page* no era la sospechada, y por ende los objetivos esperados por negocio para incrementar ventas no están sostenidos en la *landing page* si no en otros factores.
