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
