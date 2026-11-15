---
status: seed
tags:
  - stack/infra
  - type/concept
created: 2026-02-07
updated: 2026-04-06
---

Para desplegar una [[WebApp en Azure]]
### Método 1: `az webapp deploy` (ZIP Manual) 

**¿Qué hace?** 
- Tú creas el archivo .zip manualmente 
- Azure lo sube y extrae directamente 

**Pasos:** 
```bash 
# 1. Preparar tu aplicación (ejemplo con .NET) 
dotnet publish -c Release -o ./publish 

# 2. Comprimir manualmente

## En Linux/Mac 
cd ./publish 
zip -r ../deploy.zip . 
cd .. 

## En Windows PowerShell 
Compress-Archive -Path ./publish/* -DestinationPath ./deploy.zip -Force 

# 3. Deployar 
az webapp deploy \
	--resource-group rg-mi-proyecto-dev \ 
	--name app-miproyecto-api-dev \ 
	--src-path ./deploy.zip \ 
	--type zip 
	
# También soporta otros tipos 
# --type jar (para Java JAR) 
# --type war (para Java WAR) 
# --type ear (para Java EAR) 
# --type static (para sitios estáticos) 
```

 **Características:** 
 - ✅ Control total sobre qué archivos incluyes
 - ✅ Puedes comprimir desde cualquier herramienta 
 - ✅ Útil para CI/CD donde ya tienes el ZIP
 - ❌ Requiere paso extra de compresión 
 
 ---
 
 # DEPRECADO (hoy dia lo mejor es hacer el zip manual)!!!!
  ### Método 2: `az webapp deployment source config-zip` (ZIP Automático) 
  
  **¿Qué hace?** 
  - Tú apuntas a una carpeta
  - Azure comprime automáticamente
  - Sube y extrae el contenido 

**Pasos:**
```bash 
# 1. Preparar tu aplicación
dotnet publish -c Release -o ./publish 

# 2. Deployar directamente desde la carpeta
cd ./publish 
az webapp deployment source config-zip \ 
	--resource-group rg-mi-proyecto-dev \ 
	--name app-miproyecto-api-dev \ 
	--src . 
	
# O sin cambiar de directorio 
az webapp deployment source config-zip \ 
	--resource-group rg-mi-proyecto-dev \ 
	--name app-miproyecto-api-dev \ 
	--src ./publish 
	

az webapp deployment source config-zip --resource-group  --name --src ./bin/Release/net10.0/publish 
```
 
 **Características:** 
 - ✅ No necesitas comprimir manualmente 
 - ✅ Más rápido en la ejecución 
 - ✅ Usa la API de Kudu (más robusta) 
 - ✅ Mejor logging del proceso 
 - ❌ Menos control sobre la compresión 
 
 ---
 
  ### Método 3: `az webapp up` (Todo Automático)
  
   **¿Qué hace?** 
   - Detecta tu tipo de proyecto 
   - Hace el build automáticamente
   - Crea recursos si no existen 
   - Despliega todo
   
   **Pasos:** 
```bash 
# Simplemente estar en la raíz del proyecto
cd mi-proyecto/ 

# Un solo comando
az webapp up \ 
	--name app-miproyecto-api-dev \ 
	--resource-group rg-mi-proyecto-dev 

# Si es la primera vez, puedes especificar todo 
az webapp up \ 
	--name app-miproyecto-api-dev \ 
	--resource-group rg-mi-proyecto-dev \ 
	--runtime "DOTNET:8.0" \ 
	--sku B1 \ 
	--location eastus 
```

 **Características:** 
 - ✅ Súper simple, un solo comando 
 - ✅ Ideal para desarrollo rápido 
 - ✅ Crea recursos automáticamente 
 - ❌ Menos control sobre el proceso de build
 - ❌ Puede ser lento 
 - ❌ No recomendado para producción
 --- 
 
 ## Cuándo Usar Cada Método 
 ### Tabla de Decisión 

| Escenario                                          | Método Recomendado                | Razón                               |
| -------------------------------------------------- | --------------------------------- | ----------------------------------- |
| **Desarrollo local rápido**                        | `az webapp up`                    | Rapidez y simplicidad               |
| **CI/CD automatizado**                             | `az webapp deploy` con ZIP        | Control total, builds separados     |
| **Deployment manual en producción**                | `config-zip`                      | Balance entre control y simplicidad |
| **Java JAR/WAR**                                   | `az webapp deploy --type jar/war` | Soporta directamente estos formatos |
| **Necesitas incluir/excluir archivos específicos** | `az webapp deploy` con ZIP        | Control de compresión               |
| **Proyectos pequeños de Node/Python**              | `config-zip`                      | No necesitas comprimir manualmente  |
| **Proyectos compilados (.NET, Java)**              | `az webapp deploy` con ZIP        | Ya tienes el build separado         |