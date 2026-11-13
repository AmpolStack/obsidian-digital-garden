---
estado: semilla
tags:
- stack/backend
- tipo/concepto
created: 2026-10-04
updated: 2026-10-04
---

***Class By View*** es el equivalente a un controlador en [[DRF]], claro que con su propia naturaleza, este tiene la siguiente sintaxis:
```python
from django.views import View
from django.http import HttpResponse

class SaludoView(View):
    def get(self, request):
        return HttpResponse("hola")

    def post(self, request):
        return HttpResponse("recibido", status=201)
```
