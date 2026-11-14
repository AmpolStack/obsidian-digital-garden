---
estado: seed
tags:
  - stack/backend
  - type/concept
created: 2026-08-14
updated: 2026-08-14
---

# IIS

*Internet Information Services*. Servidor web de **Windows** de Microsoft, usado como *reverse proxy* frontal para exponer aplicaciones [[ASP.NET]] a internet.

## Rol frente a Kestrel
- **Kestrel** es el servidor HTTP embebido de la app → ver [[Kestrel]].
- **IIS** gestiona TLS, routing, balanceo y el ciclo de vida del proceso, delegando en Kestrel mediante *reverse proxy*.

## Relacionado
- [[C#]] / [[ASP.NET]] — framework de la aplicación.
- Alternativa en Linux/cloud: reverse proxies y proveedores cloud gestionados.
