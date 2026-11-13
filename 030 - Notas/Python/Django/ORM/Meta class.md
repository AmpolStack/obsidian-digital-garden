---
estado: semilla
tags:
- stack/backend
- tipo/concepto
created: 2026-10-03
updated: 2026-10-03
---

### `class Meta`

Opciones del modelo:
```python

class Meta:
    ordering = ["-creado_en"]
    verbose_name = "Artículo"
    verbose_name_plural = "Artículos"
    db_table = "blog_articulos"
    unique_together = [("autor", "slug")]
    indexes = [models.Index(fields=["slug"])]
    constraints = [
        models.CheckConstraint(check=models.Q(precio__gte=0), name="precio_positivo")
    ]
```


Lo más usado: `ordering`, `unique_together`, `indexes`, `constraints`, `verbose_name`.