---
status: seed
tags:
  - stack/backend
  - type/concept
created: 2026-10-03
updated: 2026-10-03
---

Es un archivo que permite la interacción directa con las funciones core de django en el contexto de la terminal.

## Commands
Para crear un comando se deben seguir los siguientes pasos teniendo en cuenta esta estructura de proyecto:
```python
mi_proyecto/
    manage.py
    configuracion/           <- proyecto, no aquí
        settings.py
        urls.py
    mi_app/                  <- app
        __init__.py
        apps.py
        models.py
        management/          <- aquí
            __init__.py
            commands/
                __init__.py
                mi_comando.py
```

1. Crear carpeta de `app-module/managenemt/commands` esta es la raíz sobre la que se buscarán los comandos personalizados `.py`.
> Lo `__init__.py` son obligatorios porque buscará por modulo.

2. Crear clase heredada de `BaseCommand`
```python
from django.core.management.base import BaseCommand

class Command(BaseCommand):
    help = "Hace algo útil"

    def add_arguments(self, parser):
        parser.add_argument("--nombre", type=str)

    def handle(self, *args, **options):
        self.stdout.write(f"Hola {options['nombre']}")
```

3. Registrar el comando
```python
python manage.py mi_comando --nombre ana
```

### Comandos más usados
| Comando         | Qué hace                                                                 |
|-----------------|--------------------------------------------------------------------------|
| runserver       | Servidor de desarrollo con autoreload                                    |
| makemigrations  | Genera archivos de migración a partir de cambios en modelos              |
| migrate         | Aplica migraciones a la base de datos                                    |
| createsuperuser | Crea un usuario admin                                                    |
| shell           | REPL de Python con Django cargado                                        |
| shell_plus      | Igual pero con todos los modelos importados (requiere django-extensions) |
| test            | Corre tests                                                              |
| collectstatic   | Recopila archivos estáticos para producción                              |
| dbshell         | Abre la consola nativa de la DB configurada                              |
| showmigrations  | Lista migraciones y su estado                                            |
| sqlmigrate      | Muestra el SQL que generaría una migración                               |
| check           | Valida la configuración del proyecto                                     |
`python manage.py help` lista todos los disponibles.