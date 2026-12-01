---
status: evergreen
tags: [stack/backend, stack/infra, type/concept]
created: 2026-11-24
updated: 2026-11-24
banner: https://i.pinimg.com/736x/57/5a/b8/575ab8dcf8dbc158bc3bfca177f84eb9.jpg
---
### Embebido en el runtime / proceso
El servidor HTTP es una dependencia más del proceso de la aplicación. Arranca con ella, comparte su ciclo de vida y no requiere un servicio previo. El contrato y el servicio de exposición viven en el mismo proceso. Ejemplos: Tomcat embebido en Spring Boot, Kestrel en ASP.NET Core, `node:http` en Node.js.

![[Pasted image 20261124231804.png]]

Precisión necesaria: el modelo embebido no es una alternativa reciente, sino el **modelo por defecto** de Spring Boot y ASP.NET Core modernos. El modelo de Application Server corresponde al Java EE clásico y al ASP.NET pre-Core, y hoy se considera legado, no el estándar.

En .NET, la evolución es ilustrativa: en ASP.NET clásico (.NET Framework), IIS actuaba como Application Server. Con ASP.NET Core se introdujo **Kestrel**, un servidor HTTP ligero embebido en el proceso, multiplataforma y de alto rendimiento. Esto dio lugar a dos modelos:
- **Out-of-process**: la app corre como proceso independiente con Kestrel; IIS (o Nginx, o Apache) actúa como **proxy inverso** que reenvía a Kestrel. Kestrel sigue siendo el servidor HTTP final.
- **In-process (predeterminado desde .NET Core 2.2)**: la app corre dentro del proceso de trabajo de IIS (`w3wp.exe`), sin salto de red; el servidor HTTP es `IISHttpServer`.

En ambos casos el servidor HTTP es una **librería dentro del proceso** de la aplicación, no un servicio externo que la contiene. Es un cambio arquitectónico respecto al modelo clásico: la aplicación pasa de ser **contenida** por el servidor a **contener** al servidor.