---
estado: seed
tags:
  - stack/backend
  - type/concept
created: 2026-10-03
updated: 2026-10-03
---

## `AppConfig` en detalle

Cada app tiene una clase `AppConfig` en su `apps.py`. Es la configuración de la app como unidad.

```python
from django.apps import AppConfig
class MiAppConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "mi_app"
    label = "miapp"
    verbose_name = "Mi aplicación"
    path = "/ruta/a/mi_app"
    def ready(self):
        ...

```

**Atributos:**

- **`name`**: ruta Python completa a la app. Ej: `"mi_app"` o `"paquete.mi_app"`. Obligatorio.
    
- **`label`**: identificador corto de la app. Se usa en `app_label` de modelos, permisos, migraciones, referencias `"app_label.ModelName"`. Por defecto es el último componente de `name`.
    
- **`verbose_name`**: nombre legible en el admin. Por defecto es `label` capitalizado.
    
- **`path`**: ruta al directorio de la app. Django lo infiere, no se suele tocar.
    
- **`default_auto_field`**: tipo de PK automático para los modelos de esta app. `BigAutoField` por defecto en apps nuevas.
    
- **`default_app_config`** (deprecado): ya no se usa.
    

**Métodos:**

- **`ready()`**: se ejecuta una sola vez, después de que todas las apps están cargadas y sus modelos importados. Aquí se registran señales, checks, o se inicializa estado.
    
- **`get_models()`**: devuelve los modelos de la app.
    
- **`get_model(model_name)`**: devuelve un modelo por nombre.
    

## `ready()` a fondo

`ready()` es el hook de inicialización. Se llama **una vez por proceso**, después de que el app registry está completamente poblado. Es el lugar correcto para:

- **Registrar señales**: conectar `post_save`, `pre_delete`, etc.
    
- **Registrar checks personalizados**: validaciones del sistema que corren con `manage.py check`.
    
- **Inicializar estado a nivel de app**: cargar configuraciones, preparar cachés.
    

Ejemplo de registro de señales:

```python
# mi_app/apps.py
from django.apps import AppConfig
class MiAppConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "mi_app"
    def ready(self):
        from . import signals  # noqa: F401

```

```python
# mi_app/signals.py
from django.db.models.signals import post_save
from django.dispatch import receiver
from .models import Articulo
@receiver(post_save, sender=Articulo)
def notificar_articulo(sender, instance, created, **kwargs):
    if created:
        ...
```


El import de `signals` dentro de `ready()` es **obligatorio**. Si lo pones a nivel de módulo en `apps.py`, Django no ha terminado de cargar los modelos y lanzará `AppRegistryNotReady`. El import diferido garantiza que corre después de que todo esté listo.

### Reglas de `ready()`

- **No importes modelos a nivel de módulo en `apps.py`**. Hazlo dentro de `ready()`.
    
- **No ejecutes queries a base de datos en `ready()`**. Puede correr antes de que la DB esté lista (migraciones, tests, etc.). Si necesitas datos, usa un management command.
    
- **No hagas trabajo pesado**. `ready()` corre en cada proceso (incluido cada worker de gunicorn). Mantenlo rápido.
    
- **No uses `ready()` para lógica de negocio**. Es solo inicialización de infraestructura.
    

### Checks personalizados


```python

# mi_app/apps.py
from django.apps import AppConfig
from django.core.checks import register, Warning
class MiAppConfig(AppConfig):
    name = "mi_app"
    def ready(self):
        from django.core.checks import register
        @register()
        def verificar_configuracion(app_configs, **kwargs):
            from django.conf import settings
            errores = []
            if not hasattr(settings, "MI_VARIABLE"):
                errores.append(Warning("Falta MI_VARIABLE en settings"))
            return errores
```
Se ejecutan con `python manage.py check` y también automáticamente al arrancar.