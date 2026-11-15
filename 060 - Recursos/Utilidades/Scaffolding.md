---
status: seed
tags:
  - type/reference
created: 2026-02-09
updated: 2026-04-06
---

```bash
### SCAFFOLDING IN EF FOR SQL SERVER IN .NET CLI
dotnet ef dbcontext scaffold "Server=Me1097;Database=JwtDbBase;Trusted_Connection=true;TrustServerCertificate=true;" Microsoft.EntityFrameworkCore.SqlServer -o Models2  

### SCAFFOLDING IN EF FOR SQL SERVER IN VISUAL STUDIO PACKAGE TERMINAL
 Scaffold-DbContext "Server=Me1097;Database=AccessControl;Trusted_Connection=true;TrustServerCertificate=true;" Microsoft.EntityFrameworkCore.SqlServer -OutputDir Models       

### SCAFFOLDING IN EF FOR MYSQL AND MARIADB IN .NET CLI
 dotnet ef dbcontext scaffold "Server=localhost;Database=sakila;Uid=root;Pwd=2024;" Pomelo.EntityFrameworkCore.MySql -o Data/ 
```

```bash
dotnet ef dbcontext scaffold "Server=Me1097;Database=one_test_db;Trusted_Connection=true;TrustServerCertificate=true;" Microsoft.EntityFrameworkCore.SqlServer -o Domain  

```
