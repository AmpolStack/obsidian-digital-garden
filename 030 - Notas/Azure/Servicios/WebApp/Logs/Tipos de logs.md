---
status: seed
tags:
  - stack/infra
  - type/concept
created: 2026-01-17
updated: 2026-08-14
---

## Tipos de logs

- Ver también: [[Logs de App Service Linux]] — logs de la plataforma.

###  1. Application Logs (nacidos del código)

- `ILogger`
    
- `Console.WriteLine`
    
- Excepciones
    

> Esto es lo que más importa como backend

---

### 2. Web Server Logs

- Requests HTTP
    
- Status codes
    
- Latencia
    

> Útil para debugging de tráfico

---

### 3. Startup Logs

- Errores al arrancar la app
    
- Problemas de runtime
    

Vital cuando la app “no levanta”