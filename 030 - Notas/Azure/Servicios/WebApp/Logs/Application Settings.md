---
estado: seed
tags:
  - stack/infra
  - type/concept
created: 2026-01-17
updated: 2026-04-06
---

***Azure*** Contempla el tema de las variables de entorno para sus *WebApps*, las mismas sobrescriben las variables de entorno de los frameworks donde se ejecuten, lo que permite obtener un comportamiento esperable en el framework que se despliega, esto permite multiples configuraciones.

Típicamente las variables de entorno se definen en archivos con extensión `yaml` o `json`, para los que *Azure* es totalmente compatible, permitiendo incluso anidar, cómo en los siguientes ejemplos:

```text
ASPNETCORE_ENVIRONMENT = Development
ConnectionStrings__Default = Server=...
Payments__TimeoutSeconds = 30
```

En donde `ConnectionStrings__Default` es equivalente a:
```json
"ConnectionStrings" : {
	"Default" : "Server=..."
}
```
Siendo `__` el operador que nos permite anidar propiedades en texto

Para el caso de ASP.NET esto se consume tal y cómo se espera en dicho entorno:
```csharp
var env = builder.Configuration["ASPNETCORE_ENVIRONMENT"];

var conn = builder.Configuration.GetConnectionString("Default");

var timeout = builder.Configuration["Payments:TimeoutSeconds"];

```

Es recomendable utilizar [[Application Settings]] en aplicaciones pequeñas, monolíticas o que tengan una seguridad de multiples niveles optima, puesto que suele llevar a diferentes problemas cómo:
- **Repetitividad**: asignar las mismas variables en varios [[WebApp en Azure]].
- **Responsabilidad de seguridad del usuario**: Hace responsable al usuario de la seguridad de sus variables, lo que puede ocasionar problemas si este usuario no está debidamente capacitado o no es lo suficientemente cuidadoso.



