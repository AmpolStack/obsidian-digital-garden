---
estado: semilla
tags:
- stack/backend
- tipo/concepto
created: 2026-10-03
updated: 2026-10-03
---

Si bien hay varias maneras de relacionar un `.env` en un proyecto, y sobre todo de [[django]] el estándar es usar la librería `django-environ` el cual se baja por medio del siguiente comando:
```bash
pip install django-environ
```
Y se implementa en el `settings.py` de la siguiente forma:
```python
import environ
from pathlib import Path

# 1. Definir la ruta base
BASE_DIR = Path(__file__).resolve().parent.parent

# 2. Inicializar environ y leer el archivo .env
env = environ.Env()
environ.Env.read_env(BASE_DIR / '.env')

# 3. Leer variables con conversión de tipos
SECRET_KEY = env('SECRET_KEY')
DEBUG = env.bool('DEBUG', default=False)
ALLOWED_HOSTS = env.list('ALLOWED_HOSTS', default=['localhost'])

# 4. Parsear URL de base de datos automáticamente
DATABASES = {
    'default': env.db('DATABASE_URL')
}

# 5. Parsear URL de caché (si usas Redis, por ejemplo)
CACHES = {
    'default': env.cache('CACHE_URL')
}
```

Y para usarla en entornos externos se importa directamente `settings.py`
```python
from django.conf import settings

class CacheService:
    def __init__(self):
        # Accedes al atributo que definiste en settings.py
        self.max_usuarios = settings.MAX_USERS_IN_CACHE

    def guardar(self, usuarios):
        # Usas el valor ya convertido a entero
        return usuarios[:self.max_usuarios]
```

Entendiendo que el archivo `.env` se vería algo así:
```
SECRET_KEY=tu-clave-secreta-super-segura
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
DATABASE_URL=postgres://usuario:password@localhost:5432/mi_base_de_datos
CACHE_URL=redis://127.0.0.1:6379/1
```
