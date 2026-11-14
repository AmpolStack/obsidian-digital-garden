---
estado: seed
tags:
  - stack/backend
  - type/concept
created: 2026-02-05
updated: 2026-08-14
---

# Historia
Anteriormente, cuando todo [[C#]] estaba limitado exclusivamente a Windows (basura), la exposición de un servidor HTTP era necesaria para [[ASP.NET]], cómo solución se propuso [[IIS]] (Internet information Services), y durante mucho tiempo funcionó.

Sin embargo, cuando [[C#]] se volvió *Open Source* y se abrió la posibilidad de correr en *Linux*, [[ASP.NET]] volvió a carecer de un servidor HTTP compatible. Esta problemática y la reciente filosofía multiplataforma que tenía la comunidad empujaron a la creación del conocido cómo `application web server`, el cual funciona cómo un interprete de `HTTP`, pero este no se encarga de la relación entre la comunicación entre el sistema operativo y la comunicación por este protocolo.

# Descripción
Lo que resuelve [[Kestrel]], es que otorga la capacidad de correr aplicaciones de ASP.NET en un entorno de comunicación optimizado, agnóstico del sistema operativo, el cual tiene un modelo basado en pipelines, lo que permite a [[Kestrel]] operar en local, y aliarse con *reverse proxies* y otros servicios.

Lo que no resuelve [[Kestrel]] es el paradigma de comunicación, el entiende `HTTP`, lo parsea y lo devuelve, pero de lo que no se encarga es de:
- TLS
- Routing de red
- Balanceo de carga

Porque dichas operaciones si requieren contacto con el SO, [[Kestrel]] se puede usar perfectamente solo, sin embargo por defecto es inseguro y poco flexible, es por eso que se suelen aliar con otros servicios. 

- Para el caso de ***Windows*** se mantuvo ***[[IIS]]*** cómo el encargado de realizar dichas tareas, permitiendo migrar poco a poco.
- Para el caso de ***Linux*** se suele implementar un *reverse-proxy* el cual se encarga de todos los temas de comunicación.

En general, si trabaja con [[Kestrel]] en local, no es necesario realizar su combinación con ninguno, sin embargo, si ha de exponer un servicio al internet, este requiere de un *reverse-proxy*.
Por suerte, prácticamente todos los proveedores de *cloud* tienen esto en cuenta, y exponen estos servicios bajo estos estándares.

# Resumen Ejecutivo
> Kestrel es el servidor HTTP embebido de ASP.NET Core, diseñado para ejecutar el pipeline de la aplicación de forma portable y eficiente. No está pensado para exposición directa a internet, por lo que en entornos cloud siempre vive detrás de un reverse proxy que maneja TLS, routing, balanceo, seguridad y el ciclo de vida del servicio.

