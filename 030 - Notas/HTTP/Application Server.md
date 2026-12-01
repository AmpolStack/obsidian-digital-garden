---
status: evergreen
tags: [stack/backend, stack/infra, type/concept]
created: 2026-11-24
updated: 2026-11-24
banner: https://i.pinimg.com/736x/57/5a/b8/575ab8dcf8dbc158bc3bfca177f84eb9.jpg
banner_position: 15
---
El servidor HTTP es un proceso independiente, ya en ejecución, en el que la aplicación se **despliega como artefacto**. El servidor implementa el protocolo HTTP, gestiona el ciclo de vida y expone el contrato (Servlet API, por ejemplo) a la aplicación desplegada.

![[Pasted image 20261124231737.png]]

Conviene precisar qué era realmente un Application Server, porque el término se usa con frecuencia de forma laxa. Era un producto de software completo y externo que proveía un **entorno de ejecución con servicios de infraestructura empresarial**:
- Gestión de transacciones (JTA)
- Seguridad declarativa
- Pooling de conexiones
- Mensajería (JMS)
- Gestión del ciclo de vida de componentes de negocio (``Servlets``, ``EJBs``)
- Contenedores Web y EJB

## ¿Cómo interactuaba el código del app con el Servidor?
La aplicación **no se comunicaba con el Application Server por red**: se **empaquetaba** (`.war`, `.ear`) y se **desplegaba dentro** del proceso del servidor, que ya estaba corriendo. El servidor era el runtime; la aplicación, una carga dinámica dentro de él. Por eso la relación era de **contención**, no de comunicación entre procesos.

El Application Server era **quien implementaba y abstraía los protocolos de exposición**. Tu Servlet no abría sockets ni parseaba peticiones; recibía objetos `HttpServletRequest` / `HttpServletResponse` ya construidos por el contenedor Web. Es decir: **el contrato (Servlet API) abstraía HTTP, y el Application Server era la implementación concreta de esa abstracción**.

## Flujos
Había dos flujos distintos:

1. **Hacia el exterior (clientes):**
	- Navegadores: **HTTP/HTTPS** contra el *listener* HTTP del servidor.
	- Clientes *rich* o stand-alone que invocaban EJBs remotos: **RMI-IIOP** (o IIOP/SSL) contra el ORB del servidor. No era HTTP, era invocación remota de objetos sobre TCP/IP.

2. **Hacia el interior (entre componentes desplegados):**
	- Servlet llamando a ``EJB co-locado`` (mismo JVM, mismo `.ear`): **interfaz Local**, llamada a método Java sin serialización ni salto de red.
	- EJB en **otro host o JVM**: **interfaz Remote**, con RMI-IIOP por red.

TCP/IP era el transporte de fondo, pero sobre él corrían protocolos distintos según el caso (HTTP para web, IIOP para EJB remoto). El Application Server era el punto donde todos esos protocolos se terminaban y se traducían al modelo de componentes interno.

> Implementación clásica de Java EE: empaquetado WAR sobre un servidor de aplicaciones externo (`WildFly`, `WebLogic`, `Tomcat standalone`). En ASP.NET clásico, IIS cumplía el mismo rol: instanciaba los objetos de la aplicación y llamaba a sus métodos al recibir una petición.