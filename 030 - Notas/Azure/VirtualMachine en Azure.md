---
status: seed
tags:
  - stack/infra
  - type/concept
created: 2026-08-14
updated: 2026-08-14
---

# VirtualMachine en Azure

*Azure Virtual Machines*. Servicio de cómputo **IaaS** que permite crear máquinas virtuales con control total del sistema operativo.

## Cuándo usar
- Necesitas control total del runtime/SO.
- Software que no corre en servicios PaaS gestionados.
- Requisitos de licenciamiento o kernel específicos.

## Diferencias con PaaS
|Aspecto|VirtualMachine (IaaS)|WebApp (PaaS)|
|---|---|---|
|Control|Total|Limitado|
|Administración|Manual (parches, SO)|Gestionada|
|Escalado|Manual|Automático|
|Costo|Mayor|Menor|

## Relacionado
- Comparar con [[WebApp]] (PaaS) y ver el [[Modelo de responsabilidad Compartida en Azure]].
- Los modelos [[IaaS]] y [[PaaS]] explican esta diferencia.
