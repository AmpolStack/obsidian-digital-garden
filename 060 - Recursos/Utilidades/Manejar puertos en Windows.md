---
estado: seed
tags:
  - type/reference
created: 2026-06-07
updated: 2026-06-07
---

Con el siguiente comando se pueden obtener los PID y puertos de los procesos
```bash
netstat -ano 
```

Con el siguiente se obtiene una tabla mucho más legible
```bash
Get-NetTCPConnection -State Listen | Select-Object LocalPort, OwningProcess, @{n='Process';e={(Get-Process -Id $_.OwningProcess).Name}} | Sort-Object LocalPort
```

Ver qué puerto ocupa específicamente un proceso
```bash
netstat -ano | findstr :8080
```

