---
estado: seed
tags:
  - type/project
created: 2026-04-10
updated: 2026-04-10
---


## General
Tabla general

| **Código** | **Tipo de Documento**          | **Mín. Longitud** | **Máx. Longitud** | **Tipo de Dato** | **Lógica / Observaciones**               |
| ---------- | ------------------------------ | ----------------- | ----------------- | ---------------- | ---------------------------------------- |
| **11**     | Registro Civil                 | 10                | 11                | Numérico         | Basado en el serial de nacimiento.       |
| **12**     | Tarjeta de Identidad           | 10                | 11                | Numérico         | Formato NUIP (10) o antiguo (11).        |
| **13**     | Cédula de Ciudadanía           | 3                 | 10                | Numérico         | Sin puntos ni comas.                     |
| **21**     | Tarjeta de Extranjería         | 3                 | 10                | Alfanumérico     | Para extranjeros menores de edad.        |
| **22**     | Cédula de Extranjería          | 3                 | 10                | Alfanumérico     | Residentes extranjeros.                  |
| **31**     | NIT                            | 5                 | 10                | Numérico         | 9 dígitos + 1 de verificación.           |
| **41**     | Pasaporte                      | 3                 | 20                | Alfanumérico     | Estándar internacional flexible.         |
| **42**     | Doc. Identificación Extranjero | 3                 | 20                | Alfanumérico     | Para personas jurídicas externas.        |
| **47**     | PEP / PPT                      | 3                 | 10                | Numérico         | Permisos especiales (Venezuela).         |
| **50**     | NIT de otro país               | 3                 | 20                | Alfanumérico     | Usado en operaciones de exportación.     |
| **91**     | NUIP                           | 10                | 10                | Numérico         | Número Único de Identificación Personal. |

## Especifica 
Tabla especifica 

| **Código** | **Abreviatura** | **Tipo de Documento**          | **Mín.** | **Máx.** | **Tipo de Dato** |
| ---------- | --------------- | ------------------------------ | -------- | -------- | ---------------- |
| **11**     | **RC**          | Registro Civil                 | 10       | 11       | Numérico         |
| **12**     | **TI**          | Tarjeta de Identidad           | 10       | 11       | Numérico         |
| **13**     | **CC**          | Cédula de Ciudadanía           | 3        | 10       | Numérico         |
| **21**     | **TE**          | Tarjeta de Extranjería         | 3        | 10       | Alfanumérico     |
| **22**     | **CE**          | Cédula de Extranjería          | 3        | 10       | Alfanumérico     |
| **31**     | **NIT**         | NIT                            | 5        | 10       | Numérico (9+DV)  |
| **41**     | **PP**          | Pasaporte                      | 3        | 20       | Alfanumérico     |
| **42**     | **DIE**         | Doc. Identificación Extranjero | 3        | 20       | Alfanumérico     |
| **47**     | **PEP**         | PEP / PPT                      | 3        | 10       | Alfanumérico     |
| **50**     | **NIE**         | NIT de otro país               | 3        | 20       | Alfanumérico     |
| **91**     | **NUIP**        | NUIP                           | 10       | 10       | Numérico         |
