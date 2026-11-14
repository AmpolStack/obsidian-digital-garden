---
estado: seed
tags:
  - stack/backend
  - type/concept
created: 2026-10-04
updated: 2026-10-04
---

## Contenido
- [[#`View` con `dispatch`|`View` con `dispatch`]]
- [[#El mixin no es solo pre-filter|El mixin no es solo pre-filter]]
- [[#Por qué se parece tanto a un middleware|Por qué se parece tanto a un middleware]]
- [[#Cómo crear un mixin custom|Cómo crear un mixin custom]]
- [[#Cómo crear un mixin custom#Mixin básico|Mixin básico]]
- [[#Cómo crear un mixin custom#Mixin con cortocircuito|Mixin con cortocircuito]]
- [[#Cómo crear un mixin custom#Mixin con configuración|Mixin con configuración]]
- [[#Cómo crear un mixin custom#Mixin que modifica el request|Mixin que modifica el request]]
- [[#Cómo crear un mixin custom#Mixin que modifica el response|Mixin que modifica el response]]
- [[#Reglas para escribir mixins|Reglas para escribir mixins]]
- [[#Mixin vs decorador: cuándo usar cuál|Mixin vs decorador: cuándo usar cuál]]
- [[#Mixin vs middleware: cuándo usar cuál|Mixin vs middleware: cuándo usar cuál]]
- [[#Orden de los mixins|Orden de los mixins]]
- [[#Ejemplo completo|Ejemplo completo]]
- [[#Resumen|Resumen]]

Para los [[CBV]] en [[django]] se usan para añadir funcionalidades en una clase, haciendo uso de la herencia. 

A diferencia de los [[FBV]] que usan decoradores como `
`@login_required`, los [[Mixin]] usan clases que aplican a todos los métodos y endpoints de la clase.
```python
from django.contrib.auth.mixins import LoginRequiredMixin, PermissionRequiredMixin

class MiVista(LoginRequiredMixin, View):
    def get(self, request):
        ...
```

Mixins comunes:
- `LoginRequiredMixin`: exige autenticación.
- `PermissionRequiredMixin`: exige permiso.
- `UserPassesTestMixin`: exige una condición custom.
- `FormMixin`, `ModelFormMixin`: añaden formularios.

### `View` con `dispatch`

`dispatch` es el método que decide qué método HTTP llamar. Puedes sobreescribirlo para lógica previa:
```python
class MiVista(View):
    def dispatch(self, request, *args, **kwargs):
        if not request.user.is_authenticated:
            return HttpResponse("no autorizado", status=401)
        return super().dispatch(request, *args, **kwargs)
    def get(self, request):
        ...
```

Casi. Tienes razón en que implementan el **pipeline pattern**, pero hay un matiz: los mixins **sí pueden ejecutar código al final**, después de la vista. Depende de cómo los escribas.

## El mixin no es solo pre-filter

Un mixin puede hacer tres cosas:

1. **Antes** de llamar a `super().dispatch()`.
2. **Decidir** si llama o no a `super().dispatch()` (cortocircuitar).
3. **Después** de que `super().dispatch()` devuelva el response.

```python
class MiMixin:
    def dispatch(self, request, *args, **kwargs):
        # 1. Antes
        print("antes de la vista")

        # 2. Delegar (o no)
        response = super().dispatch(request, *args, **kwargs)

        # 3. Después
        print("después de la vista")
        response["X-Mi-Header"] = "valor"

        return response
```

Así que sí es un pipeline completo, con fase de ida y fase de vuelta, igual que un middleware. La diferencia con middleware sigue siendo el scope (local vs global), no el patrón.

## Por qué se parece tanto a un middleware

Porque **es el mismo patrón**: función/clase que envuelve, hace algo antes, delega, hace algo después, devuelve. La diferencia es **dónde se aplica**:

- Middleware: envuelve **todo** el ciclo HTTP.
- Mixin: envuelve **solo la vista** (el `dispatch`).

Pero el patrón pipeline es idéntico. Tu intuición es correcta.

## Cómo crear un mixin custom

### Mixin básico

```python
class LoggingMixin:
    def dispatch(self, request, *args, **kwargs):
        print(f"{request.method} {request.path}")
        response = super().dispatch(request, *args, **kwargs)
        print(f"status: {response.status_code}")
        return response
```

Uso:

```python
class MiVista(LoggingMixin, View):
    def get(self, request):
        return HttpResponse("ok")
```

### Mixin con cortocircuito

```python
class SoloStaffMixin:
    def dispatch(self, request, *args, **kwargs):
        if not request.user.is_staff:
            return HttpResponseForbidden("solo staff")
        return super().dispatch(request, *args, **kwargs)
```

Si no es staff, devuelve 403 y **no llama a `super()`**, así que la vista nunca se ejecuta.

### Mixin con configuración

```python
class VerificarHeaderMixin:
    header_name = "X-Custom"   # configurable por subclase

    def dispatch(self, request, *args, **kwargs):
        if self.header_name not in request.headers:
            return HttpResponseBadRequest(f"falta {self.header_name}")
        return super().dispatch(request, *args, **kwargs)
```

Uso:

```python
class MiVista(VerificarHeaderMixin, View):
    header_name = "X-Api-Key"

    def get(self, request):
        ...
```

### Mixin que modifica el request

```python
class InjectarDatosMixin:
    def dispatch(self, request, *args, **kwargs):
        request.mi_dato = calcular_algo()
        return super().dispatch(request, *args, **kwargs)
```

Uso:

```python
class MiVista(InjectarDatosMixin, View):
    def get(self, request):
        return HttpResponse(request.mi_dato)
```

### Mixin que modifica el response

```python
class AgregarHeaderMixin:
    def dispatch(self, request, *args, **kwargs):
        response = super().dispatch(request, *args, **kwargs)
        response["X-Powered-By"] = "Django"
        return response
```

## Reglas para escribir mixins

1. **Hereda de `object`** (o de nada). No heredes de `View`.
2. **Sobreescribe `dispatch`** para lógica transversal. Si necesitas lógica específica de un método HTTP, sobreescribe `get`/`post` en su lugar.
3. **Llama a `super().dispatch()`** salvo que quieras cortocircuitar.
4. **Devuelve siempre un response**.
5. **No asumas orden**. Los mixins se ejecutan en el orden del MRO, no en el orden en que los escribes mentalmente.
6. **Usa atributos de clase para configuración** (`header_name = "X-Custom"`), así las subclases pueden personalizarlo.
7. **No hagas trabajo pesado**. El `dispatch` corre en cada request.

## Mixin vs decorador: cuándo usar cuál

- **Decorador**: FBV, o una sola vista CBV. Más simple.
- **Mixin**: varias CBV comparten lógica. Más reutilizable.

Si tienes 5 CBV que necesitan lo mismo, mixin. Si solo una, decorador con `method_decorator`.

## Mixin vs middleware: cuándo usar cuál

- **Middleware**: lógica global (todos los requests).
- **Mixin**: lógica local (algunas vistas).

## Orden de los mixins

```python
class MiVista(A, B, C, View):
    ...
```

MRO: `MiVista` → `A` → `B` → `C` → `View`.

`A.dispatch` corre primero, llama a `super()`, que va a `B.dispatch`, que llama a `super()`, que va a `C.dispatch`, que llama a `super()`, que va a `View.dispatch`, que llama a `get`/`post`.

Y en la vuelta, el response pasa por `C`, luego `B`, luego `A`. Como una cebolla.

**Regla**: mixins que cortocircuitan van primero; mixins que transforman el response van últimos.

## Ejemplo completo

```python
class LoggingMixin:
    def dispatch(self, request, *args, **kwargs):
        print(f"in: {request.method} {request.path}")
        response = super().dispatch(request, *args, **kwargs)
        print(f"out: {response.status_code}")
        return response


class SoloAutenticadosMixin:
    def dispatch(self, request, *args, **kwargs):
        if not request.user.is_authenticated:
            return HttpResponse(status=401)
        return super().dispatch(request, *args, **kwargs)


class AgregarHeaderMixin:
    def dispatch(self, request, *args, **kwargs):
        response = super().dispatch(request, *args, **kwargs)
        response["X-Custom"] = "valor"
        return response


class MiVista(SoloAutenticadosMixin, LoggingMixin, AgregarHeaderMixin, View):
    def get(self, request):
        return HttpResponse("contenido")
```

Flujo:

```
SoloAutenticadosMixin.dispatch   → verifica auth
   ↓ super()
LoggingMixin.dispatch            → log "in"
   ↓ super()
AgregarHeaderMixin.dispatch      → llama a super()
   ↓ super()
View.dispatch                    → decide get
   ↓
get(request)                     → "contenido"
   ↑
AgregarHeaderMixin               → añade header
   ↑
LoggingMixin                     → log "out"
   ↑
SoloAutenticadosMixin            → devuelve response
```

## Resumen

- Mixin **sí implementa el pipeline pattern**, con fase de ida y vuelta, igual que un middleware.
- La diferencia con middleware es el **scope**: mixin = local a la vista; middleware = global.
- Un mixin puede hacer cosas antes, decidir si delega, y hacer cosas después.
- Se crea sobreescribiendo `dispatch`, llamando a `super().dispatch()`, y devolviendo un response.
- Configuración vía atributos de clase.
- MRO determina el orden. Cortocircuitadores primero, transformadores del response después.