---
estado: seed
tags:
  - stack/backend
  - type/concept
created: 2026-10-03
updated: 2026-10-03
---

# Django `settings.py`, referencia completa

## Concepto: no es un .env

`settings.py` **no es un archivo de entorno** como `.env`. Es un **módulo Python ejecutable** que Django importa al arrancar. Puede contener lógica: condicionales, imports, lectura de variables de entorno, cálculos, etc.

La relación con `.env` es complementaria:

- **`.env`**: archivo plano con pares `KEY=VALUE`. No lo lee Django por sí solo; necesitas una librería (`python-dotenv`, `django-environ`) que lo cargue en `os.environ`.
- **`settings.py`**: módulo Python que **consume** esas variables de entorno (u otras fuentes) y las expone como atributos en mayúsculas.

Patrón común:

```python
# settings.py
import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent

SECRET_KEY = os.environ["DJANGO_SECRET_KEY"]
DEBUG = os.environ.get("DJANGO_DEBUG", "0") == "1"
```

O con una librería dedicada:

```python
import environ

env = environ.Env()
environ.Env.read_env(BASE_DIR / ".env")

SECRET_KEY = env("DJANGO_SECRET_KEY")
DEBUG = env("DEBUG")
DATABASES = {"default": env.db("DATABASE_URL")}
```

### Qué trae `settings.py` por defecto

El `settings.py` generado por `startproject` trae una configuración funcional para desarrollo. Las secciones son:

- `BASE_DIR` y rutas base
- Seguridad: `SECRET_KEY`, `DEBUG`, `ALLOWED_HOSTS`
- Apps: `INSTALLED_APPS`
- Middleware: `MIDDLEWARE`
- URLs y templates: `ROOT_URLCONF`, `TEMPLATES`
- Servidor: `WSGI_APPLICATION`, `ASGI_APPLICATION`
- Base de datos: `DATABASES`
- Validación de contraseñas: `AUTH_PASSWORD_VALIDATORS`
- Internacionalización: `LANGUAGE_CODE`, `TIME_ZONE`, `USE_I18N`, `USE_TZ`
- Estáticos: `STATIC_URL`
- PK por defecto: `DEFAULT_AUTO_FIELD`

### Configuraciones más relevantes

**`SECRET_KEY`**
Clave criptográfica para firmar sesiones, CSRF tokens y mensajes. Nunca se commitea en producción. Se carga desde variable de entorno. Django la genera aleatoriamente en desarrollo.

**`DEBUG`**
Modo desarrollo. `True`: muestra tracebacks completos, sirve archivos estáticos automáticamente, no exige `ALLOWED_HOSTS`. `False`: oculta información sensible, exige `ALLOWED_HOSTS`. **Nunca en producción.** 

**`ALLOWED_HOSTS`**
Lista de dominios desde los que se aceptan requests. Con `DEBUG=True` y lista vacía, acepta `localhost` y `127.0.0.1`. En producción debe listar los dominios reales. Si `DEBUG=False` y está vacío, Django rechaza todo con `400 Bad Request`. 

**`INSTALLED_APPS`**
Lista de todas las apps activas. Incluye las built-in (`django.contrib.*`) y las del proyecto. Django las carga al arrancar y de ahí saca modelos, migraciones, comandos, templates.

**`MIDDLEWARE`**
Pipeline de procesamiento entre request y vista. El orden importa: en la fase de request se aplica de arriba hacia abajo; en la fase de response, de abajo hacia arriba (patrón cebolla). 

**`DATABASES`**
Diccionario con la configuración de bases de datos. Por defecto SQLite. Para Postgres se usa `django.db.backends.postgresql` y se requiere `psycopg2` o `psycopg` en dependencias.

**`TEMPLATES`**
Configuración del motor de templates. `APP_DIRS: True` busca templates en la carpeta `templates/` de cada app. Los `context_processors` inyectan variables globales.

**`STATIC_URL` / `STATIC_ROOT` / `STATICFILES_DIRS`**
Gestión de archivos estáticos (CSS, JS, imágenes del sitio). `STATIC_URL` es la URL pública. `STATIC_ROOT` es el directorio donde `collectstatic` recopila archivos para producción. `STATICFILES_DIRS` son ubicaciones adicionales donde buscar. 

**`MEDIA_URL` / `MEDIA_ROOT`**
Archivos subidos por usuarios. `MEDIA_ROOT` es la ruta en disco; `MEDIA_URL` la URL pública. En producción los sirve nginx o un storage externo, no Django. 

**`DEFAULT_AUTO_FIELD`**
Tipo de PK por defecto para modelos sin `primary_key=True`. Django moderno usa `BigAutoField`.

**`AUTH_USER_MODEL`**
Modelo de usuario a usar. Por defecto `auth.User`. Se cambia si defines un modelo custom. **Debe configurarse antes de la primera migración.**

**`USE_TZ`**
Almacena fechas en UTC en la base de datos y las convierte según la zona horaria configurada. Recomendado siempre `True`.

**`LOGIN_URL` / `LOGIN_REDIRECT_URL` / `LOGOUT_REDIRECT_URL`**
Rutas de redirección para el sistema de autenticación.

### Patrón de settings por entorno

A medida que crece el proyecto, se parte `settings.py` en un paquete:

```
configuracion/
    settings/
        __init__.py
        base.py      # común
        dev.py       # importa base, sobreescribe
        prod.py      # importa base, sobreescribe
```

Se elige con `DJANGO_SETTINGS_MODULE=configuracion.settings.prod`. 

---

## Tabla de settings principales

| Setting | Default | Tipo | Para qué sirve |
|---|---|---|---|
| `SECRET_KEY` | (generado) | str | Firma criptográfica |
| `DEBUG` | `True` (startproject) | bool | Modo desarrollo |
| `ALLOWED_HOSTS` | `[]` | list | Dominios permitidos |
| `INSTALLED_APPS` | lista built-in | list | Apps activas |
| `MIDDLEWARE` | lista built-in | list | Pipeline request/response |
| `ROOT_URLCONF` | `"proyecto.urls"` | str | Módulo raíz de URLs |
| `TEMPLATES` | dict | list | Motores de templates |
| `WSGI_APPLICATION` | `"proyecto.wsgi.application"` | str | Entrypoint WSGI |
| `ASGI_APPLICATION` | (no en startproject) | str | Entrypoint ASGI |
| `DATABASES` | SQLite | dict | Config de DB |
| `AUTH_PASSWORD_VALIDATORS` | 4 validadores | list | Reglas de contraseña |
| `LANGUAGE_CODE` | `"en-us"` | str | Idioma |
| `TIME_ZONE` | `"UTC"` | str | Zona horaria |
| `USE_I18N` | `True` | bool | Internacionalización |
| `USE_TZ` | `True` | bool | Fechas en UTC |
| `STATIC_URL` | `"static/"` | str | URL estáticos |
| `STATIC_ROOT` | `None` | Path/str | Directorio collectstatic |
| `STATICFILES_DIRS` | `[]` | list | Dirs extra estáticos |
| `MEDIA_URL` | `""` | str | URL media |
| `MEDIA_ROOT` | `""` | Path/str | Directorio media |
| `DEFAULT_AUTO_FIELD` | `"django.db.models.AutoField"` | str | PK por defecto |
| `AUTH_USER_MODEL` | `"auth.User"` | str | Modelo de usuario |
| `LOGIN_URL` | `"/accounts/login/"` | str | URL login |
| `LOGIN_REDIRECT_URL` | `"/accounts/profile/"` | str | Redirect tras login |
| `LOGOUT_REDIRECT_URL` | `None` | str | Redirect tras logout |
| `DEFAULT_CHARSET` | `"utf-8"` | str | Charset respuestas |
| `DATA_UPLOAD_MAX_MEMORY_SIZE` | `2621440` | int | Límite body (bytes) |
| `DATA_UPLOAD_MAX_NUMBER_FIELDS` | `1000` | int | Máx campos GET/POST |
| `EMAIL_BACKEND` | `"django.core.mail.backends.smtp.EmailBackend"` | str | Backend de email |
| `EMAIL_HOST` | `"localhost"` | str | Host SMTP |
| `EMAIL_PORT` | `25` | int | Puerto SMTP |
| `CACHES` | `{"default": {"BACKEND": "django.core.cache.backends.locmem.LocMemCache"}}` | dict | Config de caché |
| `LOGGING` | dict | dict | Config de logging |
| `CSRF_COOKIE_SECURE` | `False` | bool | CSRF solo HTTPS |
| `SESSION_COOKIE_SECURE` | `False` | bool | Sesión solo HTTPS |
| `SECURE_SSL_REDIRECT` | `False` | bool | Redirigir a HTTPS |
| `X_FRAME_OPTIONS` | `"DENY"` | str | Protección clickjacking |
| `FILE_UPLOAD_MAX_MEMORY_SIZE` | `2621440` | int | Límite archivo en memoria |
| `DEFAULT_FILE_STORAGE` | `"django.core.files.storage.FileSystemStorage"` | str | Storage por defecto |
| `FORMAT_MODULE_PATH` | `None` | str | Formatos localizados |
| `DECIMAL_SEPARATOR` | `"."` | str | Separador decimal |
| `DATE_FORMAT` | `"N j, Y"` | str | Formato fecha |
| `DATETIME_FORMAT` | `"N j, Y, P"` | str | Formato datetime |
| `PREPEND_WWW` | `False` | bool | Prepend www |
| `APPEND_SLASH` | `True` | bool | Añadir slash final |
| `DISALLOWED_USER_AGENTS` | `[]` | list | User agents bloqueados |
| `IGNORABLE_404_URLS` | `[]` | list | URLs a ignorar en 404 |
| `SILENCED_SYSTEM_CHECKS` | `[]` | list | Checks silenciados |

> Nota: `DEFAULT_FILE_STORAGE` y `STATICFILES_STORAGE` fueron reemplazados por `STORAGES` en Django 4.2+. Se mantienen por compatibilidad.

---

## Link a documentación oficial

**Referencia completa de settings:**
https://docs.djangoproject.com/en/stable/ref/settings/

**Temas relacionados:**
- Cómo funcionan los settings: https://docs.djangoproject.com/en/stable/topics/settings/
- Variables de entorno y despliegue: https://docs.djangoproject.com/en/stable/howto/deployment/checklist/