---
estado: seed
tags:
  - stack/infra
  - type/concept
created: 2026-01-17
updated: 2026-04-06
---

En Azure la jerarquía de recursos se da de la siguiente forma:

> Subscription -> [[Resource Group en Azure]] -> [[WebApp en Azure]] -> (Deployment Slots, Configuration, Logs)

```bash
# Sintaxis básica 
az webapp create \
	--name \ 
	--resource-group \
	--plan \ 
	--runtime
```


```bash
# Ejemplo para .NET 
az webapp create \ 
	--name app-miproyecto-api-dev \
	--resource-group rg-mi-proyecto-dev \ 
	--plan plan-mi-proyecto-dev \ 
	--runtime "DOTNET:8.0"
```

**Ver runtimes disponibles:** 
```bash 
# Linux 
az webapp list-runtimes --os linux 
# Windows 
az webapp list-runtimes --os windows 
```

