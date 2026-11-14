---
estado: seed
tags:
  - stack/backend
  - type/concept
created: 2026-02-09
updated: 2026-04-06
---

Por defecto es feo. Se mejora así:
```cs
app.MapHealthChecks("/health", new HealthCheckOptions 
{     
	ResponseWriter = async (context, report) =>     
	{         
		context.Response.ContentType = "application/json";          
		
		var response = new         
		{             
			status = report.Status.ToString(),            
			checks = report.Entries.Select(e => new             
			{                 
				name = e.Key,                 
				status = e.Value.Status.ToString(),                 
				description = e.Value.Description,                 
				duration = e.Value.Duration.TotalMilliseconds             
			})         
		};          
		
		await context.Response.WriteAsJsonAsync(response);     
	} 
});
```
