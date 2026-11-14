---
estado: seed
tags:
  - stack/backend
  - type/concept
created: 2026-10-03
updated: 2026-10-03
---

El archivo `admin.py` y en general el modulo de `django.contrib.admin` en `settings.py` es una implementación para acelerar los procesos internos en la manipulación de los datos, es decir, es un wrapper sencillo para manipular las BDDs registradas.

El mismo usa dependencias de *auth* para poder gestionarse en permisos y registro de los usuarios. Para crear un usuario se hace la siguiente forma:
```python
python migrate.py createsuperuser
```
Y solicitará 3 datos:
- `username`
- `email`
- `password` (tiene que cumplir las reglas registradas en los `VALIDATORS`)

Y con ello se accede a `project-root/admin` con las sub-rutas `login` y `logout`. Dentro de estas vistas se pueden gestionar los modelos registrados, usuarios y grupos de usuarios (roles con asignación de permisos).

## Modelos
Los modelos de [[django]] se registran en admin de forma manual, por defecto únicamente registra `User` y `Group` que vienen de `django.contrib.auth`, el resto tienen que incluirse de una de las siguientes formas:
- **Sin especificar capacidades:** 
```python
admin.site.register(Library)
admin.site.register(Book)
```
- **Personalizado:**
```python
@admin.register(Autor)
class AutorAdmin(admin.ModelAdmin):
    list_display = ("nombre", "email")
    search_fields = ("nombre", "email")
```
