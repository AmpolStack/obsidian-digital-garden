---
estado: semilla
tags:
- stack/backend
- tipo/concepto
created: 2026-10-03
updated: 2026-10-03
---

### Managers

Un manager es la interfaz de acceso a la tabla. `Articulo.objects` es el manager por defecto. Puedes definir los tuyos:

python

class ArticuloManager(models.Manager):
    def publicados(self):
        return self.filter(estado="publicado")
class Articulo(models.Model):
    ...
    objects = ArticuloManager()

Uso: `Articulo.objects.publicados()`. Útil para encapsular filtros recurrentes.