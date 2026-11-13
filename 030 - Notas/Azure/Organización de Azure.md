---
estado: semilla
tags:
- stack/infra
- tipo/concepto
created: 2026-02-07
updated: 2026-04-06
---

***[[Azure]]*** se organiza de la siguiente forma:
```markdown
Cuenta
 └── Suscripción
      └── Resource Group
           └── Recursos (VM, App Service, DB, etc.)

```

donde el *Resource Group* es un contenedor lógico, el cual funciona cómo una "carpeta general de proyecto", la misma no permite anidar otras carpetas, y en ella se deberían almacenar todas las instancias que hagan referencia a un proyecto en particular.

> ***Regla de Oro***:
> Un proyecto = Un *Resource Group*

az webapp deploy --resource-group rg-first-testing --name app-test-azure-api-dev --src-path ./bin/Release/net10.0/publish --type zip
