---
estado: seed
tags:
  - stack/infra
  - type/concept
created: 2026-02-06
updated: 2026-04-06
---

Tambien llamado ***Scale Up***, corresponde a la capacidad de un servicio en particular, de aumentar sus características computacionales (CPU, GPU, RAM, CD), esta se lleva a cabo para proveer a la misma de mejores prestaciones.

Está directamente relacionada con el aumento de los usuarios, normalmente es reversible. Es la forma clásica de subir aplicaciones, sin embargo tiene un problema en particular.

**El problema de la 1 Instancia**: La instancia cómo proceso del software es la unidad de respuesta en una aplicación, por ende si se cae la misma, el servicio no va cubrir las necesidades de los usuarios, lo que se traduce en perdidas directas para el negocio, es por ello, que las aplicaciones grandes y complejas no adoptan este modelo directamente, pues requieren de **resiliencia** y **disponibilidad constante**

> Es más barata que el [[Escalado Horizontal]] normalmente, sin embargo si el problema de la 1 instancia está presente se debería de migrar a esta técnica.