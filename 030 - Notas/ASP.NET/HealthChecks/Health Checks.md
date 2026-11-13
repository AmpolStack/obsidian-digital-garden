---
estado: semilla
tags:
- stack/backend
- tipo/concepto
created: 2026-02-09
updated: 2026-08-14
---

En [[ASP.NET]] cuando y en general en los frameworks se ocupa de una manera de "comprobar" que todos o algunos aspectos en una aplicación estén funcionando, y se ha determinado por medio de la experiencia que la mejor manera de hacerlo es por medio de endpoints, es por ello que *.NET* provee de un api para dichas actividades.
# Agregar Health Checks
Para habilitar los [[Health Check]] en *.NET* basta con la siguiente línea:
```csharp
builder.Services.AddHealthChecks();
```

---
# Registrar un Health Check
Para registrarlos por su parte, el API provee muchas posibilidades, sin embargo las más básica toma todos los [[Health Check]] registrados y los ubica dentro de una ruta en particular:
```csharp
app.MapHealthChecks("/healthz")
```

## SQL Server
```csharp
builder.Services.AddHealthChecks()    
	.AddSqlServer(         
	connectionString: builder.Configuration.GetConnectionString("Default"), 
	name: "sqlserver",         
	failureStatus: HealthStatus.Unhealthy,
	timeout: TimeSpan.FromSeconds(3)     
	);
```

## Redis

```c#
.AddRedis(     
	redisConnectionString: builder.Configuration["Redis"],     
	name: "redis",     
	failureStatus: HealthStatus.Degraded 
);
```

## URL externa (API dependiente)

```c#
.AddUrlGroup(     
	new Uri("https://api.externa.com/health"),     
	name: "external-api",     
	failureStatus: HealthStatus.Degraded 
);
```

---

# Health Check Personalizado
### Ejemplo: validar lógica propia

```c#
public class CustomHealthCheck : IHealthCheck
{     
	public async Task<HealthCheckResult> CheckHealthAsync(
	    HealthCheckContext context,         
	    CancellationToken cancellationToken = default)     
	{         
	    var isOk = true; // lógica real aquí         
		    
	    if (isOk)
		    return HealthCheckResult.Healthy("Todo bien");          
			
		return HealthCheckResult.Unhealthy("Algo falló");     
	} 
}
```

Registro:

```cs
builder.Services.AddHealthChecks()     
	.AddCheck<CustomHealthCheck>("custom_check");
```


---

## Más sobre Health Checks
- [[Estados del Health Check]]
- [[Health Check UI]]
- [[Respuesta JSON personalizada en Health Check]]
- [[Configuración de Application Insights en ASP.NET para Health Checks]]