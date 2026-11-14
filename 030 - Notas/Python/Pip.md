---
estado: seed
tags:
  - stack/backend
  - type/concept
created: 2026-10-03
updated: 2026-10-20
---

[[Pip]] es el manejador de paquetes principal de [[Python|Python]], el equivalente a `npm`, `componser`, `artissan`, `nuget`, `maven`...etc.
Permite instalar paquetes desde su plataforma, tiene 2 modalidades de uso

1. **Desde el *PATH* de `python`:** Especialmente útil en contextos sin el *PATH* de `pip` instalado, como en [[venv]]
```python
python -m pip install X_PACKAGE
```
2. **Desde el *PATH* propio:** Azúcar sintáctica para evitar escribir tanto, usa los *PATH* globales o del entorno virtual
```python
pip install X_PACKAGE
```

