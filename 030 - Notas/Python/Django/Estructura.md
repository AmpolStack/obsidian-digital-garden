---
estado: seed
tags:
  - stack/backend
  - type/concept
created: 2026-10-03
updated: 2026-10-03
---

La estructura inicial de [[django]] es la siguiente:

```python
manage.py # Es como un cli ligth para manipular django y sus funcionalidades, como artisan o javac
configuracion/ # Carpeta compartida del proyecto
    __init__.py # Indicador de módulo
    settings.py # En donde existen todas las variables de entorno globales
    urls.py # registrador de urls en su scope, cada app tiene uno y el proyecto tiene una para registrar las de cada app
    asgi.py # Interfaz asíncrona para la interacción web (otorga http 2.2, websockets, webhooks..etc)
    wsgi.py # Interfaz bloqueante para la interacción web, clásica y estandar, no soporta asincronía
```

- **`manage.py`**  
Es un script ejecutable que actúa como **entrypoint de línea de comandos**. Todo lo que hagas con Django pasa por aquí: `runserver`, `migrate`, `makemigrations`, `createsuperuser`, `shell`, `test`, `collectstatic`, etc. Es al `manage.py` lo que `artisan` es a Laravel o `rails` a Rails, pero más minimalista. No es un framework de CLI, es un wrapper que delega en `django.core.management`.

- **`configuracion/`**  
El paquete Python del proyecto. El nombre "configuracion" lo elegiste tú al hacer `startproject`. Django por defecto lo llamaría igual que el proyecto. Es la carpeta de **configuración global**, no de lógica de negocio.

- **`configuracion/__init__.py`**  
Vacío. Marca la carpeta como paquete Python. Sin él, los imports relativos no funcionan correctamente.

- **`configuracion/settings.py`**  
Toda la configuración del proyecto: apps instaladas, base de datos, middleware, claves, idioma, zona horaria, rutas de templates, etc. Es un módulo Python normal, así que puedes usar lógica (leer variables de entorno, condicionales, etc.).

- **`configuracion/urls.py`**  
El enrutador raíz. Django no tiene un sistema de rutas "global" tipo Express; tiene un **árbol de URLs** que se va delegando. Este es el nodo raíz.

- **`configuracion/asgi.py`**  
Punto de entrada para **ASGI** (Asynchronous Server Gateway Interface). Es el estándar moderno para servidores async (WebSockets, SSE, HTTP/2). Se usa en producción con servidores como `uvicorn`, `daphne`, `hypercorn`.

- **`configuracion/wsgi.py`**  
Punto de entrada para **WSGI** (Web Server Gateway Interface). El estándar clásico y síncrono. Se usa en producción con `gunicorn`, `uwsgi`. La mayoría de despliegues Django usan WSGI, aunque ASGI está creciendo.

