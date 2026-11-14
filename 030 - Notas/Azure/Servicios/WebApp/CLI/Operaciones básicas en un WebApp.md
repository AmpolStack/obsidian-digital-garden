---
estado: seed
tags:
  - stack/infra
  - type/concept
created: 2026-02-07
updated: 2026-04-06
---

### Operaciones básicas en [[WebApp en Azure]] 

```bash 
# Reiniciar la Web App 
az webapp restart \
	--name app-miproyecto-api-dev \
	--resource-group rg-mi-proyecto-dev 

# Detener la Web App 
az webapp stop \ 
	--name app-miproyecto-api-dev \ 
	--resource-group rg-mi-proyecto-dev 
	
# Iniciar la Web App 
az webapp start \ 
	--name app-miproyecto-api-dev \ 
	--resource-group rg-mi-proyecto-dev 
	
az webapp start --name app-test-azure-api-dev --resource-group rg-first-testing

# Ver el estado 
az webapp show \ 
	--name app-miproyecto-api-dev \ 
	--resource-group rg-mi-proyecto-dev \ 
	--query state -o tsv 
```
