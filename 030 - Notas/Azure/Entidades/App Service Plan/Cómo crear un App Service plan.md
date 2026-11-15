---
status: seed
tags:
  - stack/infra
  - type/concept
created: 2026-02-07
updated: 2026-04-06
---

[[App Service Plan en Azure]]

```bash 
# Sintaxis básica
az appservice plan create \ 
	--name \ 
	--resource-group \ 
	--sku \ 
	--is-linux # o --is-windows

# Ejemplo práctico 
az appservice plan create \
	--name plan-mi-proyecto-dev \ 
	--resource-group rg-mi-proyecto-dev \ 
	--sku B1 \ 
	--is-linux 
	
# Para Windows (omite --is-linux) 	
az appservice plan create \ 
	--name plan-mi-proyecto-win \ 
	--resource-group rg-mi-proyecto-dev \ 
	--sku B1
```


**SKUs más comunes:**

| SKU  | Nombre     | CPU        | RAM     | Precio/mes aprox | Uso recomendado             |
| ---- | ---------- | ---------- | ------- | ---------------- | --------------------------- |
| F1   | Free       | Compartida | 1 GB    | Gratis           | Desarrollo / pruebas        |
| B1   | Basic 1    | 1 core     | 1.75 GB | $13              | Desarrollo / apps pequeñas  |
| B2   | Basic 2    | 2 cores    | 3.5 GB  | $26              | Apps medianas               |
| S1   | Standard 1 | 1 core     | 1.75 GB | $70              | Producción pequeña          |
| P1V2 | Premium V2 | 1 core     | 3.5 GB  | $146             | Producción con alta demanda |



```bash
# Ver todos los SKUs disponibles 
az appservice plan list --query "[].{Name:name, SKU:sku.name, Size:sku.tier}" -o table 
```




