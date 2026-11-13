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
