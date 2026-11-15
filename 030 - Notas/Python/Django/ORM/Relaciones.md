---
status: seed
tags:
  - stack/backend
  - type/concept
created: 2026-10-03
updated: 2026-10-03
---

### Relaciones

- **`ForeignKey`** (N-1):

```python

class Articulo(models.Model):
    autor = models.ForeignKey(Autor, on_delete=models.CASCADE, related_name="articulos")
```

- `on_delete` obligatorio: `CASCADE`, `PROTECT`, `SET_NULL`, `SET_DEFAULT`, `DO_NOTHING`.
    
- `related_name`: nombre del acceso inverso. `autor.articulos.all()`.
    
- `null=True`: la relación puede estar vacía.
    

- **`OneToOneField`** (1-1):

```python

class Perfil(models.Model):
    usuario = models.OneToOneField(User, on_delete=models.CASCADE)
```

Se usa para extender el modelo `User` con datos adicionales.

- **`ManyToManyField`** (N-N):

```python

class Articulo(models.Model):
    etiquetas = models.ManyToManyField("Etiqueta", related_name="articulos")
```

Django crea automáticamente una tabla intermedia. Puedes definirla explícitamente con `through=` si necesitas campos extra en la relación.