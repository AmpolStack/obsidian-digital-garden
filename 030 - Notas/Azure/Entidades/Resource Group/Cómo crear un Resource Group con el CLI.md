---
estado: seed
tags:
  - stack/infra
  - type/concept
created: 2026-01-17
updated: 2026-04-06
---

Para crear un [[Resource Group en Azure]] se hace de la siguiente forma:

```bash
# Sintaxis básica 
az group create \ 
	--name \ 
	--location
	 
# Ejemplo práctico 
az group create \ 
	--name rg-mi-proyecto-dev \ 
	--location eastus 

# Ver regiones disponibles 
az account list-locations --output table
```