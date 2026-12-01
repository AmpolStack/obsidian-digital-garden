---
status: evergreen
tags: [stack/backend, stack/infra, type/concept]
created: 2026-11-24
updated: 2026-11-24
banner: https://i.pinimg.com/1200x/9e/94/78/9e94780eb24b85222fdc2d2ac4998890.jpg
---
Desde el [[Backend]] la relación entre los servicios HTTP y los marcos de implementación de cada *framework* está caracterizada por interfaces o por descripciones genéricas del contrato: ambas delimitan las capacidades del servicio en función de los módulos con los que interactúa. Para ordenar la comparación conviene separar tres elementos que suelen confundirse, y precisar la terminología histórica, porque el término "Application Server" se ha usado con laxitud y eso distorsiona el eje real de comparación.
## Descomposición de un servicio
La construcción de un servicio expuesto sobre HTTP requiere tres elementos conceptualmente distintos:

1. **Lógica de aplicación**: el dominio, los casos de uso y la persistencia. Es independiente del protocolo.
2. **[[#Interfaz HTTP (contrato)]]**: la especificación que describe cómo la lógica se mapea a operaciones HTTP. Puede ser una especificación formal e independiente del framework (PSR en [[PHP]], Servlet API en [[Java]], `HttpContext` en .NET) o una descripción de capacidades embebida en el propio framework.
3. **[[#Servicio de exposición HTTP]]*: la implementación concreta que recibe la petición desde el socket, la parsea según el protocolo y la entrega al contrato.

> El contrato (punto 2) es abstracto; el servicio de exposición (punto 3) es concreto. La confusión habitual es atribuir al contrato la responsabilidad del parseo HTTP, cuando esa función corresponde al servicio de exposición.

---
## Interfaz HTTP (contrato)
Depende de una especificación, que puede adoptar dos formas:

- **Especificación formal e independiente del framework**: PSR-7/PSR-15 en [[PHP]], Servlet API en [[Java]]. Permite que la lógica se ejecute sobre distintas implementaciones sin cambios.
- **Descripción genérica embebida en el framework**: la "superficie" que [[NestJS]] expone a través de sus adaptadores. No es una especificación externa, pero cumple la misma función de mediación.

Su propósito es desacoplar la lógica del servicio de exposición concreto, de modo que el código de aplicación no dependa de una librería HTTP particular. Es importante notar que el contrato es **ortogonal al modelo de exposición**: el mismo contrato (la Servlet API) se ejecuta tanto sobre WildFly (exposición externa) como sobre Tomcat embebido (exposición embebida) sin que la aplicación cambie. Solo cambia dónde vive el servidor que la invoca.

---
## Servicio de exposición HTTP
El verdadero eje de comparación histórica **no es** "contrato frente a proxy" ni "framework frente a servidor". Es **cómo se implementa el servicio de exposición HTTP**. Hay dos modelos, y son excluyentes entre sí.

1. Desde un servicio externo ([[Application Server]])
2. Embebido en el runtime/proceso [[Web Server]]

---
## Capa adicional: el proxy inverso
Independientemente del modelo de exposición, en producción suele anteponerse un proxy inverso (Nginx, Apache, HAProxy). Tratarlo como alternativa al modelo de exposición es un error habitual: **el proxy inverso existe en producción independientemente del modelo de exposición**, sea embebido o externo.
Su función no es implementar HTTP "real" —eso lo hace siempre el servicio de exposición—, sino actuar como capa de borde:
- Terminación TLS
- Servido de estáticos
- Balanceo de carga
- Buffering, compresión, rate limiting, WAF
- Ocultación del puerto interno y cabeceras de seguridad