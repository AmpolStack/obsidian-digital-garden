---
status: seed
tags:
  - stack/backend
  - type/concept
created: 2026-02-09
updated: 2026-04-06
---

### Instalar

```bash
dotnet add package AspNetCore.HealthChecks.UI 
dotnet add package AspNetCore.HealthChecks.UI.Client
```

### Configurar

```cs
builder.Services.AddHealthChecksUI(options => 
{     
	options.AddHealthCheckEndpoint("API", "/health/ready"); 
})
.AddInMemoryStorage();
```

Middleware:

```cs
app.MapHealthChecksUI(options => 
{     
	options.UIPath = "/health-ui"; 
});
```


➡️ Abres:

`/health-ui`

Dashboard con estados, historial y tiempos
