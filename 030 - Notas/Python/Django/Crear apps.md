---
estado: seed
tags:
  - stack/backend
  - type/concept
created: 2026-10-03
updated: 2026-10-03
---

Para crear una app en [[django]] se hace por medio del siguiente comando:
```bash
python manage.py startapp mi_app
```
Lo que genera la siguiente estructura:
```
mi_app/
    __init__.py
    admin.py
    apps.py
    migrations/
        __init__.py
    models.py
    tests.py
    views.py
```

> Django no genera `urls.py`, `templates/` ni `management/` por defecto. Se crean a mano cuando se necesitan.

- **`admin.py`**: aquí registras modelos para que aparezcan en el panel admin. Sin esto, tus modelos no aparecen.

- **`apps.py`**: configuración de la app. Django moderno usa una clase `AppConfig` con metadatos como `name`, `verbose_name`, `default_auto_field`. `default_auto_field` define el tipo de PK automático para los modelos de esta app. `verbose_name` es el nombre legible en el admin.

- **`models.py`**: los modelos (tablas). Cada clase hereda de `django.db.models.Model`. Django mapea cada clase a una tabla.

- **`views.py`**: vistas, funciones o clases que reciben un request y devuelven un response.

- **`migrations/`**: historial de cambios de esquema. Cada archivo describe un cambio en los modelos. Django los genera con `makemigrations` y los aplica con `migrate`.

- **`tests.py`**: tests de la app. Django usa `unittest` por defecto; `pytest-django` es común en proyectos serios.

Vale, vamos con un recorrido por los archivos de una app, con ejemplos reales de cada uno y qué es relevante en la práctica.

## `models.py`

Es el corazón de la app. Cada clase es una tabla, cada atributo una columna. Django genera el SQL de creación y las migraciones a partir de aquí.

```python
from django.db import models

class Autor(models.Model):
    nombre = models.CharField(max_length=100)
    email = models.EmailField(unique=True)
    bio = models.TextField(blank=True)

    def __str__(self):
        return self.nombre

class Articulo(models.Model):
    ESTADOS = [
        ("borrador", "Borrador"),
        ("publicado", "Publicado"),
    ]

    titulo = models.CharField(max_length=200)
    slug = models.SlugField(unique=True)
    contenido = models.TextField()
    autor = models.ForeignKey(Autor, on_delete=models.CASCADE, related_name="articulos")
    estado = models.CharField(max_length=20, choices=ESTADOS, default="borrador")
    publicado_en = models.DateTimeField(null=True, blank=True)
    creado_en = models.DateTimeField(auto_now_add=True)
    actualizado_en = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-creado_en"]
        indexes = [models.Index(fields=["slug"])]

    def __str__(self):
        return self.titulo
```

Puntos clave:

- **`CharField`** requiere `max_length`. No hay `VARCHAR` sin límite en Django (usa `TextField` para eso).
- **`ForeignKey`** requiere `on_delete`. Opciones: `CASCADE` (borra hijos), `PROTECT` (impide borrar padre), `SET_NULL` (pone a null), `SET_DEFAULT`, `DO_NOTHING`.
- **`related_name`** define el nombre del acceso inverso: `autor.articulos.all()`.
- **`null=True`** afecta a la columna en DB (permite NULL). **`blank=True`** afecta a la validación de formularios (permite vacío). No son lo mismo.
- **`auto_now_add`** pone la fecha solo al crear. **`auto_now`** la actualiza en cada save.
- **`choices`** limita los valores válidos y genera un select en formularios.
- **`class Meta`** agrupa opciones del modelo: `ordering`, `indexes`, `unique_together`, `verbose_name`, `db_table`, etc.
- **`__str__`** es lo que se muestra en el admin y en la shell. Impleméntalo siempre.

## `admin.py`

El admin es un CRUD automático sobre tus modelos. Sin registrarlos, no aparecen.

Mínimo:

```python
from django.contrib import admin
from .models import Autor, Articulo

admin.site.register(Autor)
admin.site.register(Articulo)
```

Pero el admin se personaliza muchísimo. Ejemplo realista:

```python
from django.contrib import admin
from .models import Autor, Articulo

@admin.register(Autor)
class AutorAdmin(admin.ModelAdmin):
    list_display = ("nombre", "email")
    search_fields = ("nombre", "email")
    ordering = ("nombre",)

@admin.register(Articulo)
class ArticuloAdmin(admin.ModelAdmin):
    list_display = ("titulo", "autor", "estado", "creado_en")
    list_filter = ("estado", "autor")
    search_fields = ("titulo", "contenido")
    prepopulated_fields = {"slug": ("titulo",)}
    date_hierarchy = "creado_en"
    list_editable = ("estado",)
    readonly_fields = ("creado_en", "actualizado_en")
    fieldsets = (
        ("Contenido", {"fields": ("titulo", "slug", "contenido")}),
        ("Metadatos", {"fields": ("autor", "estado", "publicado_en")}),
        ("Auditoría", {"fields": ("creado_en", "actualizado_en"), "classes": ("collapse",)}),
    )
```

- **`list_display`**: columnas visibles en la lista.
- **`list_filter`**: filtros laterales.
- **`search_fields`**: campos buscables.
- **`prepopulated_fields`**: autocompleta un campo a partir de otro en el formulario (típico slug desde título).
- **`list_editable`**: edición inline desde la lista. Requiere que el campo esté también en `list_display`.
- **`readonly_fields`**: solo lectura.
- **`fieldsets`**: agrupa campos en secciones del formulario.
- **`date_hierarchy`**: navegación por fecha arriba.

**Inlines**: editar modelos relacionados dentro del formulario del padre:

```python
class ComentarioInline(admin.TabularInline):
    model = Comentario
    extra = 1

@admin.register(Articulo)
class ArticuloAdmin(admin.ModelAdmin):
    inlines = [ComentarioInline]
```

`TabularInline` (fila) o `StackedInline` (bloque). Muy útil para relaciones 1-N.

**Acciones personalizadas**:

```python
@admin.register(Articulo)
class ArticuloAdmin(admin.ModelAdmin):
    actions = ["publicar"]

    @admin.action(description="Publicar seleccionados")
    def publicar(self, request, queryset):
        queryset.update(estado="publicado")
```

**`admin.site`**: es el registro global. Puedes personalizar títulos:

```python
admin.site.site_header = "Panel de mi proyecto"
admin.site.site_title = "Mi proyecto"
admin.site.index_title = "Administración"
```

**Relevancia**: el admin es una herramienta interna, no un frontend para usuarios finales. Se usa para operaciones de negocio, moderación, soporte, y para inspeccionar datos durante desarrollo. En producción se restringe con permisos.

## `views.py`

Aquí viven las vistas. Al principio verás funciones (FBV, Function-Based Views):

```python
from django.shortcuts import render, get_object_or_404
from django.http import HttpResponse
from .models import Articulo

def lista_articulos(request):
    articulos = Articulo.objects.filter(estado="publicado")
    return render(request, "blog/lista.html", {"articulos": articulos})

def detalle_articulo(request, slug):
    articulo = get_object_or_404(Articulo, slug=slug)
    return render(request, "blog/detalle.html", {"articulo": articulo})
```

Y luego clases (CBV, Class-Based Views):

```python
from django.views.generic import ListView, DetailView
from .models import Articulo

class ListaArticulos(ListView):
    model = Articulo
    template_name = "blog/lista.html"
    context_object_name = "articulos"
    queryset = Articulo.objects.filter(estado="publicado")

class DetalleArticulo(DetailView):
    model = Articulo
    template_name = "blog/detalle.html"
    slug_field = "slug"
    slug_url_kwarg = "slug"
```

Los CBV son potentes pero tienen mucha "magia". Cuando entremos a DRF, las vistas basadas en clases serán el pan de cada día. Por ahora quédate con que existen y que abstraen patrones comunes (lista, detalle, crear, editar, borrar).

**Shortcuts comunes**:

- `render(request, template, context)`: renderiza un template.
- `redirect(url_o_nombre)`: redirige.
- `get_object_or_404(Model, **kwargs)`: obtiene o lanza 404.
- `get_list_or_404(Model, **kwargs)`: igual pero para listas.
- `HttpResponse`, `JsonResponse`, `HttpResponseRedirect`.

## `urls.py` (por app)

Dentro de la app:

```python
from django.urls import path
from . import views

app_name = "blog"

urlpatterns = [
    path("", views.lista_articulos, name="lista"),
    path("<slug:slug>/", views.detalle_articulo, name="detalle"),
]
```

Y en el `urls.py` raíz:

```python
from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path("admin/", admin.site.urls),
    path("blog/", include("blog.urls")),
]
```

Puntos clave:

- **`app_name`** define un namespace. Se usa así: `{% url 'blog:detalle' slug=articulo.slug %}` o `reverse("blog:detalle", kwargs={"slug": ...})`.
- **`path()`** usa convertidores de tipo: `<int:id>`, `<slug:slug>`, `<uuid:id>`, `<str:nombre>`, `<path:ruta>`.
- **`re_path()`** para regex, cuando `path()` no alcanza.
- **`include()`** delega en otro módulo de URLs.
- **`name`** es el nombre de la ruta, usado para `reverse` y `{% url %}`. No hardcodees URLs.

## `templates/`

Estructura recomendada:

```
blog/
    templates/
        blog/
            base.html
            lista.html
            detalle.html
            partials/
                _articulo_card.html
```

La subcarpeta `blog/` evita colisiones con templates de otras apps. Django busca con `APP_DIRS=True` en la carpeta `templates/` de cada app.

Ejemplo de `blog/templates/blog/lista.html`:

```html
{% extends "blog/base.html" %}

{% block contenido %}
  <h1>Artículos</h1>
  <ul>
    {% for articulo in articulos %}
      <li>
        <a href="{% url 'blog:detalle' slug=articulo.slug %}">{{ articulo.titulo }}</a>
        por {{ articulo.autor.nombre }}
      </li>
    {% empty %}
      <li>No hay artículos.</li>
    {% endfor %}
  </ul>
{% endblock %}
```

**El sistema de templates de Django (DTL)** es su propio lenguaje: `{% %}` para tags, `{{ }}` para variables, filtros con `|`. Es intencionalmente limitado para que no metas lógica de negocio. En DRF casi no lo usarás, pero para el admin y para alguna vista puntual sí.

## `tests.py`

Django viene con `unittest`. Ejemplo:

```python
from django.test import TestCase
from .models import Autor, Articulo

class ArticuloTests(TestCase):
    def setUp(self):
        self.autor = Autor.objects.create(nombre="Ana", email="ana@x.com")
        self.articulo = Articulo.objects.create(
            titulo="Hola", slug="hola", contenido="...", autor=self.autor
        )

    def test_str(self):
        self.assertEqual(str(self.articulo), "Hola")

    def test_lista(self):
        response = self.client.get("/blog/")
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "Hola")
```

Django te da un `TestCase` que envuelve cada test en una transacción y hace rollback al final (no ensucia la DB). También hay `Client` para simular requests.

En proyectos serios se usa `pytest-django`. Lo veremos en Fase 5.

## `migrations/`

No las escribes a mano. Las genera Django:

```bash
python manage.py makemigrations blog
```

Genera algo como `blog/migrations/0001_initial.py`:

```python
from django.db import migrations, models
import django.db.models.deletion

class Migration(migrations.Migration):
    initial = True
    dependencies = []
    operations = [
        migrations.CreateModel(
            name="Autor",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False)),
                ("nombre", models.CharField(max_length=100)),
                ...
            ],
        ),
        ...
    ]
```

Y se aplican con:

```bash
python manage.py migrate
```

**Reglas**:

- Commitea siempre las migraciones.
- No las edites a mano salvo que sepas lo que haces.
- Nunca borres una migración ya aplicada en producción.
- Si dos ramas generan migraciones en paralelo, puedes tener conflictos. Se resuelven con `makemigrations --merge`.
- Puedes inspeccionar el SQL con `python manage.py sqlmigrate blog 0001`.

## `management/commands/`

Cualquier archivo dentro de `management/commands/` es un comando. Ejemplo `blog/management/commands/publicar_pendientes.py`:

```python
from django.core.management.base import BaseCommand
from django.utils import timezone
from blog.models import Articulo

class Command(BaseCommand):
    help = "Publica artículos cuya fecha ya pasó"

    def add_arguments(self, parser):
        parser.add_argument("--dry-run", action="store_true")

    def handle(self, *args, **options):
        pendientes = Articulo.objects.filter(
            estado="borrador", publicado_en__lte=timezone.now()
        )
        if options["dry_run"]:
            self.stdout.write(f"Se publicarían {pendientes.count()}")
            return
        actualizados = pendientes.update(estado="publicado")
        self.stdout.write(self.style.SUCCESS(f"Publicados: {actualizados}"))
```

Uso:

```bash
python manage.py publicar_pendientes --dry-run
python manage.py publicar_pendientes
```

`self.stdout.write`, `self.style.SUCCESS/WARNING/ERROR`, `self.stderr` para errores. Ideal para cronjobs, seeds, tareas de mantenimiento.

## `signals.py`

Las señales son eventos del ORM. Se conectan con `@receiver`. Ejemplo:

```python
from django.db.models.signals import post_save
from django.dispatch import receiver
from .models import Articulo

@receiver(post_save, sender=Articulo)
def notificar_nuevo_articulo(sender, instance, created, **kwargs):
    if created and instance.estado == "publicado":
        # enviar email, encolar tarea, etc.
        ...
```

Se conecta en `apps.py`:

```python
class BlogConfig(AppConfig):
    name = "blog"

    def ready(self):
        from . import signals  # noqa
```

Señales comunes: `pre_save`, `post_save`, `pre_delete`, `post_delete`, `m2m_changed`, `request_started`, `request_finished`, `user_logged_in`. Úsalas con moderación: abusan de la magia y dificultan el debugging. Muchas veces es mejor sobreescribir `save()` o usar un service layer.

## `forms.py` (no generado)

Cuando trabajas con formularios HTML (no DRF), defines formularios aquí:

```python
from django import forms
from .models import Articulo

class ArticuloForm(forms.ModelForm):
    class Meta:
        model = Articulo
        fields = ["titulo", "slug", "contenido", "autor", "estado"]
```

Se renderizan en templates y validan automáticamente. En DRF, los **serializers** cumplen un rol análogo. No profundizo aquí porque los veremos en Fase 4.

## `serializers.py` (no generado, DRF)

Cuando entres a DRF, cada app tendrá su `serializers.py` con clases que convierten modelos a JSON y viceversa. Es al `forms.py` lo que DRF al Django clásico. Fase 4.

## `services.py` / `selectors.py` (no generado, patrón)

Muchos proyectos separan la lógica de negocio de las vistas:

- **`services.py`**: operaciones que escriben (crear, actualizar, borrar, orquestar).
- **`selectors.py`**: consultas que leen (querysets complejos, filtros reutilizables).

No es una convención oficial de Django, es un patrón de la comunidad. Mantiene las vistas delgadas y los modelos sin lógica de negocio pesada. Útil cuando el proyecto crece.

## Resumen de qué es relevante

- `models.py`: define datos y relaciones. `__str__` siempre. `Meta` para opciones.
- `admin.py`: CRUD interno. `list_display`, `search_fields`, `list_filter`, inlines.
- `views.py`: reciben request, devuelven response. FBV al inicio, CBV cuando domines.
- `urls.py`: rutas con nombres (`name`), namespaces (`app_name`), `include`.
- `templates/`: con subcarpeta del nombre de la app. DTL limitado a propósito.
- `tests.py`: `TestCase` con rollback automático. `pytest-django` en proyectos serios.
- `migrations/`: generadas, commiteadas, no editadas a mano.
- `management/commands/`: comandos CLI. Ideales para cronjobs y mantenimiento.
- `signals.py`: eventos del ORM. Úsalos con moderación.
- `forms.py` / `serializers.py`: validación y (de)serialización. DRF en Fase 4.
- `services.py` / `selectors.py`: patrón para separar lógica. Opcional.

¿Avanzamos con el Bloque 5 (models en profundidad) o prefieres primero el Bloque 6 (migraciones) para cerrar el ciclo modelo → tabla?